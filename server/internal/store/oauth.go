package store

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
)

// ErrInvalidOAuthCode is returned when a one-time OAuth login code is unknown,
// already used or expired.
var ErrInvalidOAuthCode = errors.New("invalid or expired oauth login code")

// GetUserByOAuthIdentity loads the operator account linked to a provider
// subject (for example Google's "sub").
func (s *Store) GetUserByOAuthIdentity(ctx context.Context, provider, subject string) (*AdminUser, error) {
	row := s.DB.QueryRowContext(ctx, `SELECT `+prefixedAdminUserColumns("u")+`
		FROM admin_users u JOIN admin_oauth_identities i ON i.user_id = u.id
		WHERE i.provider = $1 AND i.subject = $2`, strings.TrimSpace(provider), strings.TrimSpace(subject))
	user, err := scanAdminUser(row)
	if err != nil {
		if IsNoRows(err) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return user, nil
}

func prefixedAdminUserColumns(alias string) string {
	cols := []string{
		"id::text", "email", "password_hash", "first_name", "last_name", "is_active",
		"is_super_admin", "console_permissions", "created_at", "updated_at",
	}
	out := make([]string, len(cols))
	for i, col := range cols {
		out[i] = alias + "." + col
	}
	return strings.Join(out, ", ")
}

// LinkOAuthIdentity records that an operator account owns a provider subject.
// Linking an already-linked subject is a no-op so concurrent callbacks cannot
// steal an identity from another account.
func (s *Store) LinkOAuthIdentity(ctx context.Context, userID uuid.UUID, provider, subject, email string) error {
	email = strings.ToLower(strings.TrimSpace(email))
	if len(email) > 254 {
		email = email[:254]
	}
	_, err := s.DB.ExecContext(ctx, `INSERT INTO admin_oauth_identities (user_id, provider, subject, email)
		VALUES ($1,$2,$3,$4) ON CONFLICT (provider, subject) DO NOTHING`,
		userID, strings.TrimSpace(provider), strings.TrimSpace(subject), email)
	return err
}

// CreateOAuthLoginCode stores the SHA-256 hash of a one-time login code. It
// also prunes codes that expired or were consumed more than a day ago.
func (s *Store) CreateOAuthLoginCode(ctx context.Context, userID uuid.UUID, codeHash string, expiresAt time.Time) error {
	if _, err := s.DB.ExecContext(ctx, `DELETE FROM oauth_login_codes
		WHERE expires_at < NOW() - INTERVAL '1 day' OR (used_at IS NOT NULL AND used_at < NOW() - INTERVAL '1 day')`); err != nil {
		return err
	}
	_, err := s.DB.ExecContext(ctx, `INSERT INTO oauth_login_codes (code_hash, user_id, expires_at) VALUES ($1,$2,$3)`,
		codeHash, userID, expiresAt)
	return err
}

// ConsumeOAuthLoginCode atomically marks a valid one-time code as used and
// returns the account it belongs to. Replays, unknown codes and expired codes
// return ErrInvalidOAuthCode.
func (s *Store) ConsumeOAuthLoginCode(ctx context.Context, codeHash string) (uuid.UUID, error) {
	var userID uuid.UUID
	err := s.DB.QueryRowContext(ctx, `UPDATE oauth_login_codes SET used_at = NOW()
		WHERE code_hash = $1 AND used_at IS NULL AND expires_at > NOW()
		RETURNING user_id`, codeHash).Scan(&userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return uuid.Nil, ErrInvalidOAuthCode
		}
		return uuid.Nil, err
	}
	return userID, nil
}
