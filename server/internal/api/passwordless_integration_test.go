package api_test

import (
	"net/http"
	"testing"
)

func TestPasswordlessSignInPersonalWorkspaceOrgAndPassword(t *testing.T) {
	e := newTestEnv(t)

	// A brand-new identifier signs in without a password. It gets a personal
	// workspace so the dashboard and Get started load normally; the account is
	// marked new so the console opens Get started.
	status, login := e.do(http.MethodPost, "/api/auth/login", "", map[string]any{
		"email": "new-owner@example.test",
	})
	if status != http.StatusOK {
		t.Fatalf("passwordless login = %d %v", status, login)
	}
	token := login["token"].(string)
	if login["new_account"] != true {
		t.Fatalf("new passwordless account should set new_account=true: %v", login)
	}
	org := mustObject(t, login, "org")
	if org["slug"] != "new-owner-workspace" || org["name"] != "new-owner Workspace" {
		t.Fatalf("unexpected personal workspace: %v", org)
	}
	user := mustObject(t, login, "user")
	if user["has_password"] != false {
		t.Fatalf("new passwordless account should report has_password=false: %v", user)
	}
	if orgs, _ := login["orgs"].([]any); len(orgs) != 1 {
		t.Fatalf("new passwordless account should have one personal workspace: %v", login["orgs"])
	}

	// The personal workspace is fully usable before the named org is created.
	status, me := e.do(http.MethodGet, "/api/auth/me", token, nil)
	if status != http.StatusOK || mustObject(t, me, "org")["slug"] != "new-owner-workspace" {
		t.Fatalf("/auth/me = %d %v", status, me)
	}
	if status, _ := e.do(http.MethodGet, "/api/admin/agent/control-plane", token, nil); status != http.StatusOK {
		t.Fatalf("control-plane in personal workspace = %d; want 200", status)
	}

	// Create the named organization from Get started (the dedicated org).
	status, created := e.do(http.MethodPost, "/api/orgs", token, map[string]any{"name": "Northwind Goods"})
	if status != http.StatusCreated {
		t.Fatalf("create org = %d %v", status, created)
	}
	dedicated := mustObject(t, created, "org")
	if dedicated["slug"] != "northwind-goods" {
		t.Fatalf("unexpected org slug: %v", dedicated)
	}
	if orgs, _ := created["orgs"].([]any); len(orgs) != 2 {
		t.Fatalf("account should now have personal + dedicated workspaces: %v", created["orgs"])
	}
	orgToken := created["token"].(string)
	if mustObject(t, created, "org")["slug"] != "northwind-goods" {
		t.Fatalf("created org session should switch to the new organization: %v", created["org"])
	}

	// Setting the password works from the org session and flips has_password.
	status, setPw := e.do(http.MethodPost, "/api/auth/password", orgToken, map[string]any{"password": "northwind-pass-1"})
	if status != http.StatusOK || setPw["ok"] != true {
		t.Fatalf("set password = %d %v", status, setPw)
	}
	if mustObject(t, setPw, "user")["has_password"] != true {
		t.Fatalf("set password should mark has_password=true: %v", setPw)
	}

	// Future sign-ins require the password, and wrong passwords are rejected.
	if status, _ := e.do(http.MethodPost, "/api/auth/login", "", map[string]any{
		"email": "new-owner@example.test",
	}); status != http.StatusUnauthorized {
		t.Fatalf("passwordless login after password = %d; want 401", status)
	}
	if status, _ := e.do(http.MethodPost, "/api/auth/login", "", map[string]any{
		"email": "new-owner@example.test", "password": "wrong-password",
	}); status != http.StatusUnauthorized {
		t.Fatalf("wrong password login = %d; want 401", status)
	}
	status, relogin := e.do(http.MethodPost, "/api/auth/login", "", map[string]any{
		"email": "new-owner@example.test", "password": "northwind-pass-1",
		"org_id": dedicated["id"],
	})
	if status != http.StatusOK || mustObject(t, relogin, "org")["slug"] != "northwind-goods" {
		t.Fatalf("login with password = %d %v", status, relogin)
	}
	if relogin["new_account"] != nil {
		t.Fatalf("returning login should not be flagged new: %v", relogin)
	}

	// Passwordless sign-in is case-insensitive for existing passwordless
	// accounts, and an existing org-less passwordless account is repaired with
	// a personal workspace on its next sign-in.
	status, second := e.do(http.MethodPost, "/api/auth/login", "", map[string]any{"email": "Second.User"})
	if status != http.StatusOK || second["org"] == nil || second["new_account"] != true {
		t.Fatalf("username passwordless login = %d %v", status, second)
	}
	status, again := e.do(http.MethodPost, "/api/auth/login", "", map[string]any{"email": "second.user"})
	if status != http.StatusOK || again["user"].(map[string]any)["id"] != second["user"].(map[string]any)["id"] {
		t.Fatalf("case-insensitive repeat passwordless login = %d %v", status, again)
	}
	if again["new_account"] != nil {
		t.Fatalf("repeat passwordless login should not be flagged new: %v", again)
	}
}
