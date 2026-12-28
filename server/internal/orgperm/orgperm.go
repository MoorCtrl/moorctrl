// Package orgperm defines organization team permission sets. They describe
// what a person in the organization is allowed to ask agents to do and
// approve; the runtime shares the sender's set with the agent as org context.
package orgperm

import "strings"

// Set is one named permission set.
type Set struct {
	Key         string   `json:"key"`
	Label       string   `json:"label"`
	Description string   `json:"description"`
	Permissions []string `json:"permissions"`
}

var sets = []Set{
	{
		Key: "owner", Label: "Owner / admin",
		Description: "Full organization view — can ask for anything and approve any operation.",
		Permissions: []string{"conversations", "orders", "returns", "inventory", "fulfilment", "packaging", "shipping", "approvals", "team", "billing"},
	},
	{
		Key: "operations", Label: "Operations",
		Description: "Runs the day-to-day queue: orders, returns, stock, fulfilment, shipping and approvals.",
		Permissions: []string{"conversations", "orders", "returns", "inventory", "fulfilment", "packaging", "shipping", "approvals"},
	},
	{
		Key: "support", Label: "Customer support",
		Description: "Handles customer conversations, order status and return triage.",
		Permissions: []string{"conversations", "orders", "returns"},
	},
	{
		Key: "warehouse", Label: "Warehouse & fulfilment",
		Description: "Pick, pack, packaging, stock counts and shipment updates.",
		Permissions: []string{"fulfilment", "packaging", "inventory", "shipping"},
	},
	{
		Key: "finance", Label: "Finance & returns",
		Description: "Refunds, returns, delivery promises and billing questions.",
		Permissions: []string{"orders", "returns", "approvals", "billing"},
	},
	{
		Key: "viewer", Label: "Viewer",
		Description: "Read-only view of orders, stock, returns and shipments.",
		Permissions: []string{"read"},
	},
}

var byKey = func() map[string]Set {
	out := map[string]Set{}
	for _, s := range sets {
		out[s.Key] = s
	}
	return out
}()

// Sets returns every permission set in display order.
func Sets() []Set {
	out := make([]Set, len(sets))
	for i, s := range sets {
		cp := s
		cp.Permissions = append([]string{}, s.Permissions...)
		out[i] = cp
	}
	return out
}

// Lookup validates a permission set key.
func Lookup(key string) (Set, bool) {
	s, ok := byKey[strings.ToLower(strings.TrimSpace(key))]
	if !ok {
		return Set{}, false
	}
	cp := s
	cp.Permissions = append([]string{}, s.Permissions...)
	return cp, true
}

// Label returns the display label for a permission set key, falling back to
// the key itself.
func Label(key string) string {
	if s, ok := Lookup(key); ok {
		return s.Label
	}
	return strings.TrimSpace(key)
}
