-- Organization people: the owner/operator profile and other team members
-- working in the organization. Each person has a phone number so agents can
-- recognize who is texting, plus a title and permission set shared with agents
-- as organization context. Team people are separate from customer contacts
-- and from AI teams.

CREATE TABLE IF NOT EXISTS agent_org_people (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
    first_name TEXT NOT NULL DEFAULT '' CHECK (length(first_name) <= 80),
    last_name TEXT NOT NULL DEFAULT '' CHECK (length(last_name) <= 80),
    email TEXT NOT NULL DEFAULT '' CHECK (length(email) <= 254),
    phone TEXT NOT NULL DEFAULT '' CHECK (length(phone) <= 32),
    title TEXT NOT NULL DEFAULT '' CHECK (length(title) <= 100),
    permission_set TEXT NOT NULL DEFAULT 'operations' CHECK (length(trim(permission_set)) BETWEEN 1 AND 40),
    permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_agent_org_people_org_user
    ON agent_org_people (org_id, user_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_agent_org_people_org_phone
    ON agent_org_people (org_id, phone) WHERE phone <> '' AND is_active;
CREATE INDEX IF NOT EXISTS idx_agent_org_people_org_name
    ON agent_org_people (org_id, lower(last_name), lower(first_name));
