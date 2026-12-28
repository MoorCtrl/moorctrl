package api

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/google/uuid"

	"github.com/MoorCtrl/moorctrl/internal/access"
	"github.com/MoorCtrl/moorctrl/internal/auth"
	"github.com/MoorCtrl/moorctrl/internal/store"
)

func (s *Server) handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeOK(w, map[string]any{
		"status":  "ok",
		"service": "moorctl",
		"version": Version,
	})
}

// loginLimiter is a small in-memory per-IP failure limiter for the login
// endpoint. It slows down credential stuffing without external dependencies.
type loginLimiter struct {
	mu       sync.Mutex
	max      int
	window   time.Duration
	attempts map[string]*loginAttempt
}

type loginAttempt struct {
	count   int
	resetAt time.Time
}

func newLoginLimiter(max int, window time.Duration) *loginLimiter {
	return &loginLimiter{max: max, window: window, attempts: map[string]*loginAttempt{}}
}

func (l *loginLimiter) allow(key string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	entry, ok := l.attempts[key]
	if !ok {
		return true
	}
	if time.Now().After(entry.resetAt) {
		delete(l.attempts, key)
		return true
	}
	return entry.count < l.max
}

func (l *loginLimiter) fail(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	if len(l.attempts) > 10000 {
		now := time.Now()
		for k, v := range l.attempts {
			if now.After(v.resetAt) {
				delete(l.attempts, k)
			}
		}
	}
	entry, ok := l.attempts[key]
	if !ok || time.Now().After(entry.resetAt) {
		l.attempts[key] = &loginAttempt{count: 1, resetAt: time.Now().Add(l.window)}
		return
	}
	entry.count++
}

func (l *loginLimiter) reset(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	delete(l.attempts, key)
}

type userViewPayload struct {
	ID                 string   `json:"id"`
	Email              string   `json:"email"`
	FirstName          string   `json:"first_name"`
	LastName           string   `json:"last_name"`
	IsActive           bool     `json:"is_active"`
	IsSuperAdmin       bool     `json:"is_super_admin"`
	HasPassword        bool     `json:"has_password"`
	ConsolePermissions []string `json:"console_permissions"`
}

type orgViewPayload struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Slug string `json:"slug"`
}

type orgMembershipPayload struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Slug         string `json:"slug"`
	IsSuperAdmin bool   `json:"is_super_admin"`
	IsActive     bool   `json:"is_active"`
}

func userView(user *store.AdminUser, eff access.Effective) userViewPayload {
	return userViewPayload{
		ID: user.ID, Email: user.Email, FirstName: user.FirstName, LastName: user.LastName,
		IsActive: user.IsActive, IsSuperAdmin: user.IsSuperAdmin,
		HasPassword:        user.HasPassword(),
		ConsolePermissions: append([]string{}, eff.Permissions...),
	}
}

func orgMembershipViews(orgs []store.OrgMembership) []orgMembershipPayload {
	out := make([]orgMembershipPayload, 0, len(orgs))
	for _, m := range orgs {
		out = append(out, orgMembershipPayload{ID: m.Org.ID, Name: m.Org.Name, Slug: m.Org.Slug, IsSuperAdmin: m.IsSuperAdmin, IsActive: m.IsActive})
	}
	return out
}

func sessionPayload(token string, expiresAt time.Time, user *store.AdminUser, eff access.Effective, membership *store.OrgMembership, orgs []store.OrgMembership) map[string]any {
	var org any
	if membership != nil {
		org = orgViewPayload{ID: membership.Org.ID, Name: membership.Org.Name, Slug: membership.Org.Slug}
	}
	return map[string]any{
		"token":      token,
		"expires_at": expiresAt,
		"user":       userView(user, eff),
		"org":        org,
		"orgs":       orgMembershipViews(orgs),
	}
}

// validLoginIdentifier accepts an email address or a username-like handle
// (3-254 characters, no spaces) for passwordless sign-in.
func validLoginIdentifier(identifier string) bool {
	if len(identifier) < 3 || len(identifier) > 254 {
		return false
	}
	if strings.Contains(identifier, "@") {
		return emailPattern.MatchString(identifier)
	}
	for _, r := range identifier {
		if !((r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '.' || r == '_' || r == '-') {
			return false
		}
	}
	return true
}

func personalWorkspaceName(user *store.AdminUser) string {
	const suffix = " Workspace"
	name := strings.TrimSpace(user.FirstName + " " + user.LastName)
	if name == "" {
		name = strings.TrimSpace(user.Email)
		if at := strings.Index(name, "@"); at > 0 {
			name = name[:at]
		}
	}
	if name == "" {
		name = "moorctrl"
	}
	return truncateRunes(name, 80-len(suffix)) + suffix
}

// ensurePersonalWorkspace gives an account a personal workspace when it has no
// active organization membership. New passwordless accounts need a workspace
// to load the dashboard before they create their named organization in
// Get started, and the same fallback repairs sessions from before that change.
func (s *Server) ensurePersonalWorkspace(ctx context.Context, user *store.AdminUser) ([]store.OrgMembership, bool, error) {
	userID, err := uuid.Parse(user.ID)
	if err != nil {
		return nil, false, err
	}
	orgs, err := s.st.ListOrgsForUser(ctx, userID)
	if err != nil {
		return nil, false, err
	}
	for _, m := range orgs {
		if m.IsActive {
			return orgs, false, nil
		}
	}
	org, err := s.st.CreateOrganizationWithOwner(ctx, personalWorkspaceName(user), userID)
	if err != nil {
		return nil, false, err
	}
	orgID, err := uuid.Parse(org.ID)
	if err != nil {
		return nil, false, err
	}
	s.rec.Audit(store.WithOrg(ctx, orgID), userID, user.Email, "org.create", "organization", org.ID, nil,
		map[string]any{"name": org.Name, "slug": org.Slug, "via": "passwordless"}, "", "")
	orgs, err = s.st.ListOrgsForUser(ctx, userID)
	if err != nil {
		return nil, false, err
	}
	return orgs, true, nil
}

// handleLogin authenticates a global account and issues a session for one of
// its organizations (the requested org_id, or the first active membership).
// Accounts without a password can sign in with just their email or username.
// An unknown identifier creates a passwordless account with a personal
// workspace; the operator then creates their named organization in Get started.
func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	ip := clientIP(r)
	if !s.loginLimiter.allow(ip) {
		w.Header().Set("Retry-After", "300")
		writeErr(w, http.StatusTooManyRequests, "too many failed login attempts; try again later")
		return
	}
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
		OrgID    string `json:"org_id"`
	}
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4<<10))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid request body")
		return
	}
	identifier := strings.ToLower(strings.TrimSpace(req.Email))
	if identifier == "" {
		writeErr(w, http.StatusBadRequest, "email or username is required")
		return
	}
	password := req.Password
	newAccount := false
	user, err := s.st.GetUserByEmail(r.Context(), identifier)
	if errors.Is(err, store.ErrNotFound) {
		if password != "" {
			s.loginLimiter.fail(ip)
			writeErr(w, http.StatusUnauthorized, "No account found. Leave the password blank to continue.")
			return
		}
		if !validLoginIdentifier(identifier) {
			writeErr(w, http.StatusBadRequest, "enter a valid email or username (3-254 characters, no spaces)")
			return
		}
		created, cerr := s.st.CreateUserAccount(r.Context(), identifier, "", "", "")
		if cerr != nil {
			if errors.Is(cerr, store.ErrEmailExists) {
				user, err = s.st.GetUserByEmail(r.Context(), identifier)
				if err != nil {
					writeCPError(w, err)
					return
				}
			} else {
				writeCPError(w, cerr)
				return
			}
		} else {
			user = created
			newAccount = true
		}
	} else if err != nil {
		writeCPError(w, err)
		return
	}
	if !user.IsActive {
		s.loginLimiter.fail(ip)
		writeErr(w, http.StatusUnauthorized, "invalid email or password")
		return
	}
	if password != "" {
		if !user.HasPassword() || !auth.CheckPassword(user.PasswordHash, password) {
			s.loginLimiter.fail(ip)
			// Deliberately identical response for inactive account and wrong
			// password so accounts cannot be enumerated.
			writeErr(w, http.StatusUnauthorized, "invalid email or password")
			return
		}
	} else if user.HasPassword() {
		writeErr(w, http.StatusUnauthorized, "password is required for this account")
		return
	}
	userID, err := uuid.Parse(user.ID)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "account record is invalid")
		return
	}
	orgs, err := s.st.ListOrgsForUser(r.Context(), userID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	requestedOrg := strings.TrimSpace(req.OrgID)
	var membership *store.OrgMembership
	for i := range orgs {
		m := &orgs[i]
		if !m.IsActive {
			continue
		}
		if requestedOrg != "" && m.Org.ID != requestedOrg {
			continue
		}
		membership = m
		break
	}
	if membership == nil && requestedOrg != "" {
		writeErr(w, http.StatusForbidden, "you are not an active member of that organization")
		return
	}
	if membership == nil {
		var provisioned bool
		orgs, provisioned, err = s.ensurePersonalWorkspace(r.Context(), user)
		if err != nil {
			writeCPError(w, err)
			return
		}
		newAccount = newAccount || provisioned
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
	var account *store.AdminUser
	var orgID uuid.UUID
	if membership != nil {
		parsed, perr := uuid.Parse(membership.Org.ID)
		if perr != nil {
			writeErr(w, http.StatusInternalServerError, "organization record is invalid")
			return
		}
		orgID = parsed
		account, err = s.st.GetUserForOrg(r.Context(), orgID, userID)
		if err != nil || !account.IsActive {
			writeErr(w, http.StatusUnauthorized, "account is inactive")
			return
		}
	} else {
		account = user
	}
	token, expiresAt, err := s.tokens.Generate(userID, account.Email, orgID)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "unable to issue session")
		return
	}
	s.loginLimiter.reset(ip)
	payload := sessionPayload(token, expiresAt, account, effectiveFor(account), membership, orgs)
	if newAccount {
		payload["new_account"] = true
	}
	writeOK(w, payload)
}

// handleSignup creates a global account and a brand-new organization owned by
// that account (super admin), seeding the built-in control-plane catalog, and
// returns a ready-to-use session.
func (s *Server) handleSignup(w http.ResponseWriter, r *http.Request) {
	ip := clientIP(r)
	if !s.loginLimiter.allow(ip) {
		w.Header().Set("Retry-After", "300")
		writeErr(w, http.StatusTooManyRequests, "too many attempts; try again later")
		return
	}
	var req struct {
		Email     string `json:"email"`
		Password  string `json:"password"`
		FirstName string `json:"first_name"`
		LastName  string `json:"last_name"`
		OrgName   string `json:"org_name"`
	}
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 8<<10))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid request body")
		return
	}
	email, firstName, lastName, err := validateOperatorFields(req.Email, req.FirstName, req.LastName)
	if err != nil {
		writeCPError(w, err)
		return
	}
	if err := validatePassword(req.Password); err != nil {
		writeCPError(w, err)
		return
	}
	orgName := strings.TrimSpace(req.OrgName)
	if orgName == "" || len(orgName) > 80 {
		writeErr(w, http.StatusBadRequest, "organization name must be 1-80 characters")
		return
	}
	if _, gerr := s.st.GetUserByEmail(r.Context(), email); gerr == nil {
		writeErr(w, http.StatusConflict, "An account with this email already exists. Sign in instead.")
		return
	} else if !errors.Is(gerr, store.ErrNotFound) {
		writeCPError(w, gerr)
		return
	}
	hash, err := auth.HashPassword(req.Password)
	if err != nil {
		writeCPError(w, err)
		return
	}
	user, err := s.st.CreateUserAccount(r.Context(), email, hash, firstName, lastName)
	if err != nil {
		if errors.Is(err, store.ErrEmailExists) {
			writeErr(w, http.StatusConflict, "An account with this email already exists. Sign in instead.")
			return
		}
		writeCPError(w, err)
		return
	}
	userID, _ := uuid.Parse(user.ID)
	org, err := s.st.CreateOrganizationWithOwner(r.Context(), orgName, userID)
	if err != nil {
		s.loginLimiter.fail(ip)
		writeErr(w, http.StatusInternalServerError, "could not create the organization")
		return
	}
	orgID, _ := uuid.Parse(org.ID)
	account, err := s.st.GetUserForOrg(r.Context(), orgID, userID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	orgs, err := s.st.ListOrgsForUser(r.Context(), userID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	membership := &store.OrgMembership{Org: *org, IsSuperAdmin: true, ConsolePermissions: []string{}, IsActive: true}
	token, expiresAt, err := s.tokens.Generate(userID, account.Email, orgID)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "unable to issue session")
		return
	}
	s.loginLimiter.reset(ip)
	s.rec.Audit(store.WithOrg(r.Context(), orgID), userID, account.Email, "org.create", "organization", org.ID, nil,
		map[string]any{"name": org.Name, "slug": org.Slug, "via": "signup"}, "", "")
	writeJSON(w, http.StatusCreated, sessionPayload(token, expiresAt, account, effectiveFor(account), membership, orgs))
}

func (s *Server) handleMe(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil {
		writeErr(w, http.StatusUnauthorized, "authentication required")
		return
	}
	orgs, err := s.st.ListOrgsForUser(r.Context(), actx.claims.UserID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	viewUser, viewEff := actx.user, actx.eff
	if actx.membership == nil {
		var provisioned bool
		orgs, provisioned, err = s.ensurePersonalWorkspace(r.Context(), actx.user)
		if err != nil {
			writeCPError(w, err)
			return
		}
		if provisioned {
			for _, m := range orgs {
				if !m.IsActive {
					continue
				}
				if account, aerr := s.st.GetUserForOrg(r.Context(), mustUUID(m.Org.ID), actx.claims.UserID); aerr == nil {
					viewUser, viewEff = account, effectiveFor(account)
				}
				break
			}
		}
	}
	var org any
	if actx.membership != nil {
		org = orgViewPayload{ID: actx.membership.Org.ID, Name: actx.membership.Org.Name, Slug: actx.membership.Org.Slug}
	} else {
		for i := range orgs {
			if orgs[i].IsActive {
				org = orgViewPayload{ID: orgs[i].Org.ID, Name: orgs[i].Org.Name, Slug: orgs[i].Org.Slug}
				break
			}
		}
	}
	writeOK(w, map[string]any{
		"user": userView(viewUser, viewEff),
		"org":  org,
		"orgs": orgMembershipViews(orgs),
	})
}

// handleSwitchOrg issues a new session token scoped to another organization
// the account is an active member of.
func (s *Server) handleSwitchOrg(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil {
		writeErr(w, http.StatusUnauthorized, "authentication required")
		return
	}
	var req struct {
		OrgID string `json:"org_id"`
	}
	if !decodeCPJSON(w, r, &req, 4<<10) {
		return
	}
	orgID, err := uuid.Parse(strings.TrimSpace(req.OrgID))
	if err != nil {
		writeCPError(w, cpBadRequest("org_id must be a valid UUID"))
		return
	}
	userID := actx.claims.UserID
	membership, err := s.st.GetOrgMembership(r.Context(), orgID, userID)
	if err != nil || !membership.IsActive {
		writeErr(w, http.StatusForbidden, "you are not an active member of that organization")
		return
	}
	account, err := s.st.GetUserForOrg(r.Context(), orgID, userID)
	if err != nil || !account.IsActive {
		writeErr(w, http.StatusForbidden, "account is inactive in that organization")
		return
	}
	orgs, err := s.st.ListOrgsForUser(r.Context(), userID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	token, expiresAt, err := s.tokens.Generate(userID, account.Email, orgID)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "unable to issue session")
		return
	}
	writeOK(w, sessionPayload(token, expiresAt, account, effectiveFor(account), membership, orgs))
}

func (s *Server) handleListOrgs(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	orgs, err := s.st.ListOrgsForUser(r.Context(), actx.claims.UserID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	currentID := ""
	if actx.orgID != uuid.Nil {
		currentID = actx.orgID.String()
	}
	writeOK(w, map[string]any{
		"orgs":       orgMembershipViews(orgs),
		"current_id": currentID,
	})
}

// handleCreateOrg creates a new organization owned by the signed-in account
// and returns a session switched to it.
func (s *Server) handleCreateOrg(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil {
		writeErr(w, http.StatusUnauthorized, "authentication required")
		return
	}
	var req struct {
		Name string `json:"name"`
	}
	if !decodeCPJSON(w, r, &req, 4<<10) {
		return
	}
	name := strings.TrimSpace(req.Name)
	if name == "" || len(name) > 80 {
		writeCPError(w, cpBadRequest("organization name must be 1-80 characters"))
		return
	}
	userID := actx.claims.UserID
	org, err := s.st.CreateOrganizationWithOwner(r.Context(), name, userID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	orgID, _ := uuid.Parse(org.ID)
	account, err := s.st.GetUserForOrg(r.Context(), orgID, userID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	orgs, err := s.st.ListOrgsForUser(r.Context(), userID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	membership := &store.OrgMembership{Org: *org, IsSuperAdmin: true, ConsolePermissions: []string{}, IsActive: true}
	token, expiresAt, err := s.tokens.Generate(userID, account.Email, orgID)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "unable to issue session")
		return
	}
	s.rec.Audit(store.WithOrg(r.Context(), orgID), userID, account.Email, "org.create", "organization", org.ID, nil,
		map[string]any{"name": org.Name, "slug": org.Slug}, "", "")
	writeJSON(w, http.StatusCreated, sessionPayload(token, expiresAt, account, effectiveFor(account), membership, orgs))
}

// handleUpdateOrg renames the current organization (super admin only).
func (s *Server) handleUpdateOrg(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil {
		writeErr(w, http.StatusUnauthorized, "authentication required")
		return
	}
	if actx.membership == nil {
		writeErr(w, http.StatusForbidden, "create an organization first")
		return
	}
	id, ok := cpPathUUID(w, r, "id")
	if !ok {
		return
	}
	if id != actx.orgID.String() {
		writeErr(w, http.StatusForbidden, "you can only change your current organization")
		return
	}
	if !actx.eff.IsSuperAdmin {
		writeErr(w, http.StatusForbidden, "super-admin access required")
		return
	}
	var req struct {
		Name string `json:"name"`
	}
	if !decodeCPJSON(w, r, &req, 4<<10) {
		return
	}
	name := strings.TrimSpace(req.Name)
	if name == "" || len(name) > 80 {
		writeCPError(w, cpBadRequest("organization name must be 1-80 characters"))
		return
	}
	before := map[string]any{"name": actx.membership.Org.Name}
	if err := s.st.UpdateOrganizationName(r.Context(), actx.orgID, name); err != nil {
		writeCPError(w, err)
		return
	}
	s.cpAudit(r, actx.claims, "org.update", "organization", actx.orgID.String(), before, map[string]any{"name": name}, "")
	writeOK(w, map[string]any{"org": orgViewPayload{ID: actx.orgID.String(), Name: name, Slug: actx.membership.Org.Slug}})
}

// handleSetPassword sets or replaces the signed-in account's password. It is
// used by the prompt shown after an operator creates their first organization
// from a passwordless sign-in.
func (s *Server) handleSetPassword(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil || actx.user == nil {
		writeErr(w, http.StatusUnauthorized, "authentication required")
		return
	}
	var req struct {
		Password        string `json:"password"`
		CurrentPassword string `json:"current_password"`
	}
	if !decodeCPJSON(w, r, &req, 4<<10) {
		return
	}
	if actx.user.HasPassword() && !auth.CheckPassword(actx.user.PasswordHash, req.CurrentPassword) {
		writeErr(w, http.StatusUnauthorized, "current password is incorrect")
		return
	}
	if err := validatePassword(req.Password); err != nil {
		writeCPError(w, err)
		return
	}
	hash, err := auth.HashPassword(req.Password)
	if err != nil {
		writeCPError(w, err)
		return
	}
	if err := s.st.UpdateUserPassword(r.Context(), actx.claims.UserID, hash); err != nil {
		writeCPError(w, err)
		return
	}
	updated, err := s.st.GetUserByID(r.Context(), actx.claims.UserID)
	if err != nil {
		writeCPError(w, err)
		return
	}
	if actx.membership != nil {
		s.cpAudit(r, actx.claims, "operator.password.set", "admin_user", updated.ID, nil,
			map[string]any{"has_password": true}, "")
	}
	writeOK(w, map[string]any{"ok": true, "user": userView(updated, actx.eff)})
}

// handleLogout is a no-op for stateless JWTs; the client discards its token.
// It exists so clients have a stable endpoint to call on sign-out.
func (s *Server) handleLogout(w http.ResponseWriter, _ *http.Request) {
	writeOK(w, map[string]any{"ok": true})
}
