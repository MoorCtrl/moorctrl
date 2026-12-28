-- moorCtlr OAuth login: federated identities linked to operator accounts and
-- single-use, short-lived login codes handed to the browser console after a
-- provider callback. Secrets never live in the redirect URL.

CREATE TABLE IF NOT EXISTS admin_oauth_identities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'apple')),
    subject TEXT NOT NULL CHECK (length(subject) BETWEEN 1 AND 255),
    email TEXT NOT NULL DEFAULT '' CHECK (length(email) <= 254),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (provider, subject)
);
CREATE INDEX IF NOT EXISTS idx_admin_oauth_identities_user
    ON admin_oauth_identities (user_id);

CREATE TABLE IF NOT EXISTS oauth_login_codes (
    code_hash TEXT PRIMARY KEY CHECK (length(code_hash) = 64),
    user_id UUID NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_oauth_login_codes_user
    ON oauth_login_codes (user_id);
