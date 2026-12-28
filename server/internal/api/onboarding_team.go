package api

import (
	"context"
	"errors"
	"net/http"
	"strings"

	"github.com/google/uuid"

	"github.com/MoorCtrl/moorctrl/internal/orgperm"
	"github.com/MoorCtrl/moorctrl/internal/store"
)

type onboardingTeamPersonView struct {
	ID                 string   `json:"id,omitempty"`
	UserID             string   `json:"user_id,omitempty"`
	FirstName          string   `json:"first_name"`
	LastName           string   `json:"last_name"`
	Name               string   `json:"name"`
	Email              string   `json:"email"`
	Phone              string   `json:"phone"`
	Title              string   `json:"title"`
	PermissionSet      string   `json:"permission_set"`
	PermissionSetLabel string   `json:"permission_set_label"`
	Permissions        []string `json:"permissions"`
	IsSelf             bool     `json:"is_self"`
	IsSaved            bool     `json:"is_saved"`
}

type onboardingTeamView struct {
	Done           bool                       `json:"done"`
	OrgName        string                     `json:"org_name"`
	Profile        onboardingTeamPersonView   `json:"profile"`
	People         []onboardingTeamPersonView `json:"people"`
	PermissionSets []orgperm.Set              `json:"permission_sets"`
	MemberCount    int                        `json:"member_count"`
}

func orgPersonView(p store.OrgPerson, isSelf, isSaved bool) onboardingTeamPersonView {
	perms := append([]string{}, p.Permissions...)
	if perms == nil {
		perms = []string{}
	}
	return onboardingTeamPersonView{
		ID: p.ID, UserID: p.UserID, FirstName: p.FirstName, LastName: p.LastName, Name: p.FullName(),
		Email: p.Email, Phone: p.Phone, Title: p.Title,
		PermissionSet: p.PermissionSet, PermissionSetLabel: orgperm.Label(p.PermissionSet), Permissions: perms,
		IsSelf: isSelf, IsSaved: isSaved,
	}
}

func draftOrgPersonView(user *store.AdminUser, permissionSet string) onboardingTeamPersonView {
	if strings.TrimSpace(permissionSet) == "" {
		permissionSet = "owner"
	}
	set, _ := orgperm.Lookup(permissionSet)
	return onboardingTeamPersonView{
		FirstName: user.FirstName, LastName: user.LastName,
		Name: strings.TrimSpace(user.FirstName + " " + user.LastName), Email: user.Email,
		PermissionSet: set.Key, PermissionSetLabel: set.Label,
		Permissions: append([]string{}, set.Permissions...), IsSelf: true, IsSaved: false,
	}
}

func (s *Server) buildOnboardingTeamView(ctx context.Context, actx *authContext) (onboardingTeamView, error) {
	orgName := ""
	if actx.membership != nil {
		orgName = actx.membership.Org.Name
	}
	profile := draftOrgPersonView(actx.user, "owner")
	people := []onboardingTeamPersonView{}
	rows, err := s.st.ListOrgPeople(ctx)
	if err != nil {
		return onboardingTeamView{}, err
	}
	memberCount := 0
	for _, p := range rows {
		memberCount++
		if p.UserID != "" && p.UserID == actx.user.ID {
			profile = orgPersonView(p, true, true)
			profile.Email = actx.user.Email
			continue
		}
		people = append(people, orgPersonView(p, false, true))
	}
	done := profile.IsSaved && strings.TrimSpace(profile.Name) != "" && strings.TrimSpace(profile.Phone) != ""
	return onboardingTeamView{
		Done: done, OrgName: orgName, Profile: profile, People: people,
		PermissionSets: orgperm.Sets(), MemberCount: memberCount,
	}, nil
}

type orgPersonInput struct {
	FirstName     string
	LastName      string
	Email         string
	Phone         string
	Title         string
	PermissionSet string
	Permissions   []string
}

func validateOrgPersonInput(firstName, lastName, email, phone, title, permissionSet string) (orgPersonInput, error) {
	firstName = strings.TrimSpace(firstName)
	lastName = strings.TrimSpace(lastName)
	if len(firstName) > 80 || len(lastName) > 80 {
		return orgPersonInput{}, cpBadRequest("names must be 80 characters or fewer")
	}
	if firstName == "" && lastName == "" {
		return orgPersonInput{}, cpBadRequest("first_name is required")
	}
	phone = store.NormalizePhone(phone)
	digits := strings.TrimPrefix(phone, "+")
	if len(digits) < 7 || len(digits) > 20 || len(phone) > 32 {
		return orgPersonInput{}, cpBadRequest("phone must contain 7-20 digits (E.164 format such as +15551234567)")
	}
	email = strings.ToLower(strings.TrimSpace(email))
	if email != "" && (len(email) > 254 || !emailPattern.MatchString(email)) {
		return orgPersonInput{}, cpBadRequest("email is not valid")
	}
	title = strings.TrimSpace(title)
	if len(title) > 100 {
		return orgPersonInput{}, cpBadRequest("title must be 100 characters or fewer")
	}
	set, ok := orgperm.Lookup(permissionSet)
	if !ok {
		return orgPersonInput{}, cpBadRequest("permission_set must be one of the supported team permission sets")
	}
	return orgPersonInput{
		FirstName: firstName, LastName: lastName, Email: email, Phone: phone,
		Title: title, PermissionSet: set.Key, Permissions: append([]string{}, set.Permissions...),
	}, nil
}

func (s *Server) handleSaveTeamProfile(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil || !actx.eff.IsSuperAdmin {
		writeErr(w, http.StatusForbidden, "super-admin access required")
		return
	}
	var req struct {
		FirstName     string `json:"first_name"`
		LastName      string `json:"last_name"`
		Phone         string `json:"phone"`
		Title         string `json:"title"`
		PermissionSet string `json:"permission_set"`
	}
	if !decodeCPJSON(w, r, &req, 8<<10) {
		return
	}
	in, err := validateOrgPersonInput(req.FirstName, req.LastName, actx.user.Email, req.Phone, req.Title, req.PermissionSet)
	if err != nil {
		writeCPError(w, err)
		return
	}
	before, _ := s.st.GetOrgPersonByUser(r.Context(), actx.claims.UserID)
	saved, err := s.st.SaveOrgPersonProfile(r.Context(), actx.claims.UserID, actx.user.Email,
		in.FirstName, in.LastName, in.Phone, in.Title, in.PermissionSet, in.Permissions)
	if err != nil {
		if errors.Is(err, store.ErrOrgPersonPhoneExists) {
			writeCPError(w, cpConflict("Another team member already uses this phone number"))
			return
		}
		writeCPError(w, err)
		return
	}
	s.cpAudit(r, actx.claims, "team.profile_save", "org_person", saved.ID, before, orgPersonView(*saved, true, true), "")
	team, terr := s.buildOnboardingTeamView(r.Context(), actx)
	if terr != nil {
		writeCPError(w, terr)
		return
	}
	writeOK(w, map[string]any{"profile": orgPersonView(*saved, true, true), "team": team})
}

func (s *Server) handleAddTeamPerson(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil || !actx.eff.IsSuperAdmin {
		writeErr(w, http.StatusForbidden, "super-admin access required")
		return
	}
	var req struct {
		FirstName     string `json:"first_name"`
		LastName      string `json:"last_name"`
		Email         string `json:"email"`
		Phone         string `json:"phone"`
		Title         string `json:"title"`
		PermissionSet string `json:"permission_set"`
	}
	if !decodeCPJSON(w, r, &req, 8<<10) {
		return
	}
	if strings.TrimSpace(req.PermissionSet) == "" {
		req.PermissionSet = "operations"
	}
	in, err := validateOrgPersonInput(req.FirstName, req.LastName, req.Email, req.Phone, req.Title, req.PermissionSet)
	if err != nil {
		writeCPError(w, err)
		return
	}
	created, err := s.st.CreateOrgPerson(r.Context(), store.OrgPerson{
		FirstName: in.FirstName, LastName: in.LastName, Email: in.Email, Phone: in.Phone,
		Title: in.Title, PermissionSet: in.PermissionSet, Permissions: in.Permissions,
	})
	if err != nil {
		if errors.Is(err, store.ErrOrgPersonPhoneExists) {
			writeCPError(w, cpConflict("Another team member already uses this phone number"))
			return
		}
		writeCPError(w, err)
		return
	}
	s.cpAudit(r, actx.claims, "team.person_add", "org_person", created.ID, nil, orgPersonView(*created, false, true), "")
	team, terr := s.buildOnboardingTeamView(r.Context(), actx)
	if terr != nil {
		writeCPError(w, terr)
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"person": orgPersonView(*created, false, true), "team": team})
}

func (s *Server) handleUpdateTeamPerson(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil || !actx.eff.IsSuperAdmin {
		writeErr(w, http.StatusForbidden, "super-admin access required")
		return
	}
	id, ok := cpPathUUID(w, r, "id")
	if !ok {
		return
	}
	parsed, err := uuid.Parse(id)
	if err != nil {
		writeCPError(w, cpBadRequest("Invalid id"))
		return
	}
	var req struct {
		FirstName     string `json:"first_name"`
		LastName      string `json:"last_name"`
		Email         string `json:"email"`
		Phone         string `json:"phone"`
		Title         string `json:"title"`
		PermissionSet string `json:"permission_set"`
	}
	if !decodeCPJSON(w, r, &req, 8<<10) {
		return
	}
	existing, err := s.st.GetOrgPerson(r.Context(), parsed)
	if err != nil {
		if errors.Is(err, store.ErrNotFound) {
			writeCPError(w, cpNotFound("Team member not found"))
			return
		}
		writeCPError(w, err)
		return
	}
	if existing.UserID != "" {
		writeCPError(w, cpBadRequest("Edit your own profile with Save profile"))
		return
	}
	if strings.TrimSpace(req.PermissionSet) == "" {
		req.PermissionSet = existing.PermissionSet
	}
	in, err := validateOrgPersonInput(req.FirstName, req.LastName, req.Email, req.Phone, req.Title, req.PermissionSet)
	if err != nil {
		writeCPError(w, err)
		return
	}
	before := orgPersonView(*existing, false, true)
	existing.FirstName, existing.LastName, existing.Email = in.FirstName, in.LastName, in.Email
	existing.Phone, existing.Title, existing.PermissionSet, existing.Permissions = in.Phone, in.Title, in.PermissionSet, in.Permissions
	updated, err := s.st.UpdateOrgPerson(r.Context(), parsed, *existing)
	if err != nil {
		if errors.Is(err, store.ErrOrgPersonPhoneExists) {
			writeCPError(w, cpConflict("Another team member already uses this phone number"))
			return
		}
		if errors.Is(err, store.ErrNotFound) {
			writeCPError(w, cpNotFound("Team member not found"))
			return
		}
		writeCPError(w, err)
		return
	}
	s.cpAudit(r, actx.claims, "team.person_update", "org_person", updated.ID, before, orgPersonView(*updated, false, true), "")
	team, terr := s.buildOnboardingTeamView(r.Context(), actx)
	if terr != nil {
		writeCPError(w, terr)
		return
	}
	writeOK(w, map[string]any{"person": orgPersonView(*updated, false, true), "team": team})
}

func (s *Server) handleDeleteTeamPerson(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil || !actx.eff.IsSuperAdmin {
		writeErr(w, http.StatusForbidden, "super-admin access required")
		return
	}
	id, ok := cpPathUUID(w, r, "id")
	if !ok {
		return
	}
	parsed, err := uuid.Parse(id)
	if err != nil {
		writeCPError(w, cpBadRequest("Invalid id"))
		return
	}
	existing, gerr := s.st.GetOrgPerson(r.Context(), parsed)
	if gerr != nil {
		if errors.Is(gerr, store.ErrNotFound) {
			writeCPError(w, cpNotFound("Team member not found"))
			return
		}
		writeCPError(w, gerr)
		return
	}
	if existing.UserID != "" {
		writeCPError(w, cpBadRequest("You cannot remove your own profile"))
		return
	}
	if err := s.st.DeleteOrgPerson(r.Context(), parsed); err != nil {
		if errors.Is(err, store.ErrNotFound) {
			writeCPError(w, cpNotFound("Team member not found"))
			return
		}
		writeCPError(w, err)
		return
	}
	s.cpAudit(r, actx.claims, "team.person_delete", "org_person", existing.ID, orgPersonView(*existing, false, true), nil, "")
	team, terr := s.buildOnboardingTeamView(r.Context(), actx)
	if terr != nil {
		writeCPError(w, terr)
		return
	}
	writeOK(w, map[string]any{"ok": true, "team": team})
}

// handleGetOnboardingTeam returns the current organization's team directory
// view: the signed-in operator's own profile plus added team members.
func (s *Server) handleGetOnboardingTeam(w http.ResponseWriter, r *http.Request) {
	actx := authFrom(r.Context())
	if actx == nil {
		writeErr(w, http.StatusUnauthorized, "authentication required")
		return
	}
	if actx.membership == nil {
		writeErr(w, http.StatusForbidden, "create an organization first")
		return
	}
	team, err := s.buildOnboardingTeamView(r.Context(), actx)
	if err != nil {
		writeCPError(w, err)
		return
	}
	writeOK(w, map[string]any{"team": team})
}
