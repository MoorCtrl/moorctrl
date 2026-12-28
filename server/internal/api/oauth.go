package api

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/MoorCtrl/moorctrl/internal/store"
)

// OAuth login uses a Google authorization-code flow:
// the provider callback creates a single-use, short-lived login code and
// redirects back to the console, which exchanges it for a moorCtlr session via
// POST /api/auth/oauth/exchange. Session tokens never appear in a URL.
const (
	oauthStateCookie    = "moorctl_oauth_state"
	oauthRedirectCookie = "moorctl_oauth_redirect"
	oauthStateTTL       = 1800 // seconds
	oauthCodeTTL        = 5 * time.Minute
)

var (
	errOAuthEmailRequired = errors.New("the provider did not share an email address")
	errOAuthInvalidEmail  = errors.New("the provider returned an invalid email address")
)

const oauthHTTPTimeout = 15 * time.Second

type oauthIdentity struct {
	Subject   string
	Email     string
	FirstName string
	LastName  string
}

func oauthHTTPClient() *http.Client {
	return &http.Client{Timeout: oauthHTTPTimeout}
}

func randomToken(nBytes int) (string, error) {
	buf := make([]byte, nBytes)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return hex.EncodeToString(buf), nil
}

func sha256Hex(value string) string {
	sum := sha256.Sum256([]byte(value))
	return hex.EncodeToString(sum[:])
}

func secureEqual(a, b string) bool {
	if a == "" || b == "" || len(a) != len(b) {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1
}

func requestIsSecure(r *http.Request) bool {
	return r.TLS != nil || strings.EqualFold(strings.TrimSpace(r.Header.Get("X-Forwarded-Proto")), "https")
}

func requestHost(r *http.Request) string {
	host := r.Host
	if forwarded := strings.TrimSpace(r.Header.Get("X-Forwarded-Host")); forwarded != "" {
		host = forwarded
	}
	if h, _, err := net.SplitHostPort(host); err == nil {
		host = h
	}
	return strings.ToLower(strings.TrimSpace(host))
}

// setOAuthCookie stores a short-lived OAuth flow cookie.
func setOAuthCookie(w http.ResponseWriter, r *http.Request, name, value string, maxAge int, forApplePost bool) {
	secure := requestIsSecure(r)
	sameSite := http.SameSiteLaxMode
	if forApplePost && (secure || requestHost(r) == "localhost") {
		secure = true
		sameSite = http.SameSiteNoneMode
	}
	http.SetCookie(w, &http.Cookie{
		Name: name, Value: value, Path: "/", MaxAge: maxAge,
		HttpOnly: true, Secure: secure, SameSite: sameSite,
	})
}

func (s *Server) adminOrigin() string {
	if origin := strings.TrimRight(strings.TrimSpace(s.cfg.AdminURL), "/"); origin != "" {
		return origin
	}
	if len(s.cfg.AllowedOrigins) > 0 {
		return strings.TrimRight(strings.TrimSpace(s.cfg.AllowedOrigins[0]), "/")
	}
	return ""
}

// allowedAuthRedirect limits OAuth post-login redirects to this deployment's
// console origins (MOORCTL_ADMIN_URL and MOORCTL_ALLOWED_ORIGINS) so an
// attacker cannot send a one-time login code to an origin they control.
func (s *Server) allowedAuthRedirect(origin string) (string, bool) {
	origin = strings.TrimRight(strings.TrimSpace(origin), "/")
	if origin == "" {
		return "", false
	}
	parsed, err := url.Parse(origin)
	if err != nil || parsed.Scheme == "" || parsed.Host == "" || parsed.User != nil ||
		(parsed.Scheme != "http" && parsed.Scheme != "https") {
		return "", false
	}
	candidates := append([]string{s.adminOrigin()}, s.cfg.AllowedOrigins...)
	for _, candidate := range candidates {
		candidate = strings.TrimRight(strings.TrimSpace(candidate), "/")
		if candidate != "" && strings.EqualFold(candidate, origin) {
			return origin, true
		}
	}
	return "", false
}

// resolveAuthRedirect returns the validated console origin for this OAuth
// flow, defaulting to the configured admin URL when no redirect is requested.
func (s *Server) resolveAuthRedirect(r *http.Request) (string, bool) {
	requested := strings.TrimRight(strings.TrimSpace(r.URL.Query().Get("redirect")), "/")
	if requested == "" {
		origin := s.adminOrigin()
		return origin, origin != ""
	}
	return s.allowedAuthRedirect(requested)
}

// consumeRedirectCookie reads and clears the redirect-origin cookie stored at
// the start of the flow, falling back to the default admin origin.
func (s *Server) consumeRedirectCookie(w http.ResponseWriter, r *http.Request, forApplePost bool) string {
	origin := s.adminOrigin()
	if cookie, err := r.Cookie(oauthRedirectCookie); err == nil {
		if allowed, ok := s.allowedAuthRedirect(cookie.Value); ok {
			origin = allowed
		}
	}
	setOAuthCookie(w, r, oauthRedirectCookie, "", -1, forApplePost)
	return origin
}

func (s *Server) handleAuthProviders(w http.ResponseWriter, _ *http.Request) {
	writeOK(w, map[string]any{
		"google": s.cfg.GoogleOAuth.Enabled(),
		"apple":  false,
	})
}

// ── Google ──────────────────────────────────────────────────────────────────

func (s *Server) handleGoogleOAuthStart(w http.ResponseWriter, r *http.Request) {
	if !s.cfg.GoogleOAuth.Enabled() {
		writeErr(w, http.StatusServiceUnavailable, "Google sign-in is not configured")
		return
	}
	origin, ok := s.resolveAuthRedirect(r)
	if !ok {
		writeErr(w, http.StatusBadRequest, "invalid redirect origin")
		return
	}
	state, err := randomToken(24)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "unable to start Google sign-in")
		return
	}
	setOAuthCookie(w, r, oauthStateCookie, state, oauthStateTTL, false)
	setOAuthCookie(w, r, oauthRedirectCookie, origin, oauthStateTTL, false)

	params := url.Values{}
	params.Set("client_id", s.cfg.GoogleOAuth.ClientID)
	params.Set("redirect_uri", s.cfg.GoogleOAuth.RedirectURL)
	params.Set("response_type", "code")
	params.Set("scope", "openid email profile")
	params.Set("state", state)
	params.Set("access_type", "offline")
	params.Set("prompt", "select_account")
	http.Redirect(w, r, s.cfg.GoogleOAuth.AuthURL+"?"+params.Encode(), http.StatusFound)
}

func (s *Server) handleGoogleOAuthCallback(w http.ResponseWriter, r *http.Request) {
	if !s.cfg.GoogleOAuth.Enabled() {
		writeErr(w, http.StatusServiceUnavailable, "Google sign-in is not configured")
		return
	}
	state := strings.TrimSpace(r.URL.Query().Get("state"))
	cookie, err := r.Cookie(oauthStateCookie)
	if err != nil || !secureEqual(strings.TrimSpace(cookie.Value), state) {
		writeErr(w, http.StatusBadRequest, "invalid oauth state")
		return
	}
	setOAuthCookie(w, r, oauthStateCookie, "", -1, false)
	origin := s.consumeRedirectCookie(w, r, false)

	if providerErr := strings.TrimSpace(r.URL.Query().Get("error")); providerErr != "" {
		log.Printf("[oauth] google callback returned error=%q", providerErr)
		writeErr(w, http.StatusBadRequest, "Google sign-in was cancelled")
		return
	}
	code := strings.TrimSpace(r.URL.Query().Get("code"))
	if code == "" {
		writeErr(w, http.StatusBadRequest, "missing authorization code")
		return
	}

	accessToken, err := s.exchangeGoogleCode(r.Context(), code)
	if err != nil {
		log.Printf("[oauth] google token exchange failed: %v", err)
		writeErr(w, http.StatusBadGateway, "Google sign-in could not be completed")
		return
	}
	identity, err := s.fetchGoogleIdentity(r.Context(), accessToken)
	if err != nil {
		log.Printf("[oauth] google userinfo failed: %v", err)
		writeErr(w, http.StatusBadGateway, "Google sign-in could not be completed")
		return
	}
	if s.finishOAuthLogin(w, r, "google", identity, origin, false) {
		return
	}
}

func (s *Server) exchangeGoogleCode(ctx context.Context, code string) (string, error) {
	form := url.Values{}
	form.Set("code", code)
	form.Set("client_id", s.cfg.GoogleOAuth.ClientID)
	form.Set("client_secret", s.cfg.GoogleOAuth.ClientSecret)
	form.Set("redirect_uri", s.cfg.GoogleOAuth.RedirectURL)
	form.Set("grant_type", "authorization_code")
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, s.cfg.GoogleOAuth.TokenURL, strings.NewReader(form.Encode()))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	req.Header.Set("Accept", "application/json")
	resp, err := oauthHTTPClient().Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 64<<10))
	if err != nil {
		return "", err
	}
	var payload struct {
		AccessToken      string `json:"access_token"`
		TokenType        string `json:"token_type"`
		Error            string `json:"error"`
		ErrorDescription string `json:"error_description"`
	}
	if err := json.Unmarshal(body, &payload); err != nil {
		return "", fmt.Errorf("decode token response (status %d): %w", resp.StatusCode, err)
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 || payload.Error != "" {
		return "", fmt.Errorf("token endpoint rejected request (status %d error=%q description=%q)",
			resp.StatusCode, payload.Error, payload.ErrorDescription)
	}
	if strings.TrimSpace(payload.AccessToken) == "" {
		return "", errors.New("token response contained no access token")
	}
	return payload.AccessToken, nil
}

func (s *Server) fetchGoogleIdentity(ctx context.Context, accessToken string) (oauthIdentity, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, s.cfg.GoogleOAuth.UserInfoURL, nil)
	if err != nil {
		return oauthIdentity{}, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)
	req.Header.Set("Accept", "application/json")
	resp, err := oauthHTTPClient().Do(req)
	if err != nil {
		return oauthIdentity{}, err
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 64<<10))
	if err != nil {
		return oauthIdentity{}, err
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return oauthIdentity{}, fmt.Errorf("userinfo endpoint returned status %d", resp.StatusCode)
	}
	var info struct {
		ID            string `json:"id"`
		Sub           string `json:"sub"`
		Email         string `json:"email"`
		VerifiedEmail *bool  `json:"verified_email"`
		GivenName     string `json:"given_name"`
		FamilyName    string `json:"family_name"`
		Name          string `json:"name"`
	}
	if err := json.Unmarshal(body, &info); err != nil {
		return oauthIdentity{}, fmt.Errorf("decode userinfo: %w", err)
	}
	subject := strings.TrimSpace(info.ID)
	if subject == "" {
		subject = strings.TrimSpace(info.Sub)
	}
	if subject == "" {
		return oauthIdentity{}, errors.New("userinfo response contained no subject")
	}
	if info.VerifiedEmail != nil && !*info.VerifiedEmail {
		return oauthIdentity{}, errors.New("Google account email is not verified")
	}
	first, last := strings.TrimSpace(info.GivenName), strings.TrimSpace(info.FamilyName)
	if first == "" && last == "" && strings.TrimSpace(info.Name) != "" {
		parts := strings.Fields(strings.TrimSpace(info.Name))
		if len(parts) > 0 {
			first = parts[0]
		}
		if len(parts) > 1 {
			last = strings.Join(parts[1:], " ")
		}
	}
	return oauthIdentity{
		Subject: subject, Email: strings.ToLower(strings.TrimSpace(info.Email)),
		FirstName: first, LastName: last,
	}, nil
}

// ── Shared completion + one-time code exchange ──────────────────────────────

func truncateRunes(value string, max int) string {
	runes := []rune(strings.TrimSpace(value))
	if len(runes) <= max {
		return string(runes)
	}
	return strings.TrimSpace(string(runes[:max]))
}

func oauthWorkspaceName(identity oauthIdentity) string {
	name := strings.TrimSpace(identity.FirstName + " " + identity.LastName)
	if name == "" {
		if at := strings.Index(identity.Email, "@"); at > 0 {
			name = identity.Email[:at]
		}
	}
	name = truncateRunes(name, 80-len(" Workspace"))
	if name == "" {
		return "moorCtlr Workspace"
	}
	return name + " Workspace"
}

// ensureOAuthUser resolves the operator account for a provider identity:
//  1. an existing linked identity signs into its account;
//  2. a verified provider email matching an existing account links the identity;
//  3. a brand-new email creates an account and its first organization workspace.
func (s *Server) ensureOAuthUser(ctx context.Context, provider string, identity oauthIdentity) (*store.AdminUser, error) {
	email := strings.ToLower(strings.TrimSpace(identity.Email))
	if email != "" && (len(email) > 254 || !emailPattern.MatchString(email)) {
		return nil, errOAuthInvalidEmail
	}

	user, err := s.st.GetUserByOAuthIdentity(ctx, provider, identity.Subject)
	if err == nil {
		return user, nil
	}
	if !errors.Is(err, store.ErrNotFound) {
		return nil, err
	}
	if email == "" {
		return nil, errOAuthEmailRequired
	}

	linkExisting := func(existing *store.AdminUser) (*store.AdminUser, error) {
		id, perr := uuid.Parse(existing.ID)
		if perr != nil {
			return nil, perr
		}
		if lerr := s.st.LinkOAuthIdentity(ctx, id, provider, identity.Subject, email); lerr != nil {
			return nil, lerr
		}
		linked, lerr := s.st.GetUserByOAuthIdentity(ctx, provider, identity.Subject)
		if lerr != nil {
			return nil, lerr
		}
		return linked, nil
	}

	existing, err := s.st.GetUserByEmail(ctx, email)
	switch {
	case err == nil:
		return linkExisting(existing)
	case !errors.Is(err, store.ErrNotFound):
		return nil, err
	}

	// Passwordless account: OAuth-only accounts sign in through their
	// provider and create their first organization from Get started.
	created, err := s.st.CreateUserAccount(ctx, email, "", truncateRunes(identity.FirstName, 80), truncateRunes(identity.LastName, 80))
	if err != nil {
		if errors.Is(err, store.ErrEmailExists) {
			existing, gerr := s.st.GetUserByEmail(ctx, email)
			if gerr != nil {
				return nil, gerr
			}
			return linkExisting(existing)
		}
		return nil, err
	}
	createdID, err := uuid.Parse(created.ID)
	if err != nil {
		return nil, err
	}
	if err := s.st.LinkOAuthIdentity(ctx, createdID, provider, identity.Subject, email); err != nil {
		_ = s.st.DeleteUser(ctx, createdID)
		return nil, err
	}
	return created, nil
}

// finishOAuthLogin completes a provider callback: resolve the account, mint a
// one-time login code and redirect to the console callback page.
func (s *Server) finishOAuthLogin(w http.ResponseWriter, r *http.Request, provider string, identity oauthIdentity, origin string, applePost bool) bool {
	user, err := s.ensureOAuthUser(r.Context(), provider, identity)
	if err != nil {
		switch {
		case errors.Is(err, errOAuthEmailRequired):
			log.Printf("[oauth] %s callback: new account has no email address", provider)
			writeErr(w, http.StatusConflict, "The provider did not share an email address, so a new moorCtlr account cannot be created.")
		case errors.Is(err, errOAuthInvalidEmail):
			log.Printf("[oauth] %s callback: provider returned an invalid email address", provider)
			writeErr(w, http.StatusBadGateway, "The provider returned an invalid email address.")
		default:
			log.Printf("[oauth] %s callback: account resolution failed: %v", provider, err)
			writeErr(w, http.StatusInternalServerError, "Could not complete sign-in.")
		}
		return false
	}
	if !user.IsActive {
		writeErr(w, http.StatusForbidden, "account is inactive")
		return false
	}
	userID, err := uuid.Parse(user.ID)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "Could not complete sign-in.")
		return false
	}
	code, err := randomToken(32)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "Could not complete sign-in.")
		return false
	}
	if err := s.st.CreateOAuthLoginCode(r.Context(), userID, sha256Hex(code), time.Now().UTC().Add(oauthCodeTTL)); err != nil {
		log.Printf("[oauth] %s callback: failed to store login code: %v", provider, err)
		writeErr(w, http.StatusInternalServerError, "Could not complete sign-in.")
		return false
	}
	target := "/auth/callback?code=" + url.QueryEscape(code)
	if origin != "" {
		target = origin + target
	}
	log.Printf("[oauth] %s callback: issued one-time login code for %s", provider, user.Email)
	http.Redirect(w, r, target, http.StatusSeeOther)
	return true
}

// handleOAuthExchange consumes a one-time login code and returns the same
// session payload shape as /api/auth/login.
func (s *Server) handleOAuthExchange(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Code string `json:"code"`
	}
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4<<10))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil || strings.TrimSpace(req.Code) == "" {
		writeErr(w, http.StatusBadRequest, "code is required")
		return
	}
	userID, err := s.st.ConsumeOAuthLoginCode(r.Context(), sha256Hex(strings.TrimSpace(req.Code)))
	if err != nil {
		if errors.Is(err, store.ErrInvalidOAuthCode) {
			writeErr(w, http.StatusUnauthorized, "invalid or expired login code")
			return
		}
		writeCPError(w, err)
		return
	}
	user, err := s.st.GetUserByID(r.Context(), userID)
	if err != nil {
		if errors.Is(err, store.ErrNotFound) {
			writeErr(w, http.StatusUnauthorized, "invalid or expired login code")
			return
		}
		writeCPError(w, err)
		return
	}
	if !user.IsActive {
		writeErr(w, http.StatusUnauthorized, "invalid or expired login code")
		return
	}
	orgs, err := s.st.ListOrgsForUser(r.Context(), userID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	var membership *store.OrgMembership
	for i := range orgs {
		if orgs[i].IsActive {
			membership = &orgs[i]
			break
		}
	}
	provisioned := false
	if membership == nil {
		orgs, provisioned, err = s.ensurePersonalWorkspace(r.Context(), user)
		if err != nil {
			writeCPError(w, err)
			return
		}
		for i := range orgs {
			if orgs[i].IsActive {
				membership = &orgs[i]
				break
			}
		}
	}
	if membership == nil {
		writeErr(w, http.StatusInternalServerError, "could not prepare a workspace for this account")
		return
	}
	orgID, err := uuid.Parse(membership.Org.ID)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "organization record is invalid")
		return
	}
	account, err := s.st.GetUserForOrg(r.Context(), orgID, userID)
	if err != nil || !account.IsActive {
		writeErr(w, http.StatusUnauthorized, "account is inactive")
		return
	}
	token, expiresAt, err := s.tokens.Generate(userID, account.Email, orgID)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "unable to issue session")
		return
	}
	payload := sessionPayload(token, expiresAt, account, effectiveFor(account), membership, orgs)
	if provisioned {
		payload["new_account"] = true
	}
	writeOK(w, payload)
}
