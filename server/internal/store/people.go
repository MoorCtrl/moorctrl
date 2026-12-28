package store

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

// ErrOrgPersonPhoneExists is returned when another active organization person
// already uses the phone number.
var ErrOrgPersonPhoneExists = errors.New("another team member already uses this phone number")

// OrgPerson is a person in the organization directory: the operator's own
// profile or another team member added during onboarding. Phone is normalized
// to digits with an optional leading +. UserID links the person to a login
// account when the person is the operator themselves.
type OrgPerson struct {
	ID            string    `json:"id"`
	OrgID         string    `json:"-"`
	UserID        string    `json:"user_id,omitempty"`
	FirstName     string    `json:"first_name"`
	LastName      string    `json:"last_name"`
	Email         string    `json:"email"`
	Phone         string    `json:"phone"`
	Title         string    `json:"title"`
	PermissionSet string    `json:"permission_set"`
	Permissions   []string  `json:"permissions"`
	IsActive      bool      `json:"is_active"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

// FullName returns first + last name, falling back to email or phone.
func (p OrgPerson) FullName() string {
	if name := strings.TrimSpace(p.FirstName + " " + p.LastName); name != "" {
		return name
	}
	if e := strings.TrimSpace(p.Email); e != "" {
		return e
	}
	return strings.TrimSpace(p.Phone)
}

func mapOrgPersonUniqueErr(err error) error {
	if err == nil {
		return nil
	}
	var pqErr *pq.Error
	if errors.As(err, &pqErr) && pqErr.Code == "23505" {
		if strings.Contains(strings.ToLower(pqErr.Constraint), "phone") {
			return ErrOrgPersonPhoneExists
		}
		return ErrOrgPersonPhoneExists
	}
	return err
}

const orgPersonColumns = `id::text, org_id::text, COALESCE(user_id::text, ''), first_name, last_name, email, phone, title,
	permission_set, permissions, is_active, created_at, updated_at`

func scanOrgPerson(row interface{ Scan(dest ...any) error }) (*OrgPerson, error) {
	var p OrgPerson
	var permsRaw []byte
	if err := row.Scan(&p.ID, &p.OrgID, &p.UserID, &p.FirstName, &p.LastName, &p.Email, &p.Phone, &p.Title,
		&p.PermissionSet, &permsRaw, &p.IsActive, &p.CreatedAt, &p.UpdatedAt); err != nil {
		return nil, err
	}
	p.Permissions = []string{}
	if len(permsRaw) > 0 {
		_ = json.Unmarshal(permsRaw, &p.Permissions)
		if p.Permissions == nil {
			p.Permissions = []string{}
		}
	}
	return &p, nil
}

// ListOrgPeople returns the organization's active people in directory order.
func (s *Store) ListOrgPeople(ctx context.Context) ([]OrgPerson, error) {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return nil, oerr
	}
	rows, err := s.DB.QueryContext(ctx, `SELECT `+orgPersonColumns+` FROM agent_org_people
		WHERE org_id = $1 AND is_active = TRUE ORDER BY created_at ASC, lower(last_name), lower(first_name), id`, org)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []OrgPerson{}
	for rows.Next() {
		p, err := scanOrgPerson(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *p)
	}
	return out, rows.Err()
}

// GetOrgPerson loads one person in the organization.
func (s *Store) GetOrgPerson(ctx context.Context, id uuid.UUID) (*OrgPerson, error) {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return nil, oerr
	}
	row := s.DB.QueryRowContext(ctx, `SELECT `+orgPersonColumns+` FROM agent_org_people WHERE id = $1 AND org_id = $2`, id, org)
	p, err := scanOrgPerson(row)
	if err != nil {
		if IsNoRows(err) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return p, nil
}

// GetOrgPersonByUser loads the organization person linked to a login account.
func (s *Store) GetOrgPersonByUser(ctx context.Context, userID uuid.UUID) (*OrgPerson, error) {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return nil, oerr
	}
	row := s.DB.QueryRowContext(ctx, `SELECT `+orgPersonColumns+` FROM agent_org_people
		WHERE org_id = $1 AND user_id = $2 AND is_active = TRUE`, org, userID)
	p, err := scanOrgPerson(row)
	if err != nil {
		if IsNoRows(err) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return p, nil
}

// FindOrgPersonByPhone loads an active person by normalized phone. It is used
// to identify who is texting an agent.
func (s *Store) FindOrgPersonByPhone(ctx context.Context, phone string) (*OrgPerson, error) {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return nil, oerr
	}
	phone = NormalizePhone(phone)
	if phone == "" {
		return nil, ErrNotFound
	}
	row := s.DB.QueryRowContext(ctx, `SELECT `+orgPersonColumns+` FROM agent_org_people
		WHERE org_id = $1 AND phone = $2 AND is_active = TRUE`, org, phone)
	p, err := scanOrgPerson(row)
	if err != nil {
		if IsNoRows(err) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return p, nil
}

// SaveOrgPersonProfile upserts the current operator's organization profile and
// updates their account name so the roster and session stay in sync.
func (s *Store) SaveOrgPersonProfile(ctx context.Context, userID uuid.UUID, email, firstName, lastName, phone, title, permissionSet string, permissions []string) (*OrgPerson, error) {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return nil, oerr
	}
	email = strings.ToLower(strings.TrimSpace(email))
	firstName = strings.TrimSpace(firstName)
	lastName = strings.TrimSpace(lastName)
	phone = NormalizePhone(phone)
	title = strings.TrimSpace(title)
	permissionSet = strings.TrimSpace(permissionSet)
	if permissions == nil {
		permissions = []string{}
	}
	permsJSON, _ := json.Marshal(permissions)
	tx, err := s.DB.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback() }()
	if _, err := tx.ExecContext(ctx, `UPDATE admin_users SET first_name=$2, last_name=$3, updated_at=NOW() WHERE id=$1`,
		userID, firstName, lastName); err != nil {
		return nil, err
	}
	var id string
	err = tx.QueryRowContext(ctx, `SELECT id::text FROM agent_org_people WHERE org_id = $1 AND user_id = $2`, org, userID).Scan(&id)
	switch {
	case IsNoRows(err):
		err = tx.QueryRowContext(ctx, `INSERT INTO agent_org_people
			(org_id, user_id, first_name, last_name, email, phone, title, permission_set, permissions, is_active)
			VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,TRUE) RETURNING id::text`,
			org, userID, firstName, lastName, email, phone, title, permissionSet, string(permsJSON)).Scan(&id)
		if err != nil {
			return nil, mapOrgPersonUniqueErr(err)
		}
	case err != nil:
		return nil, err
	default:
		if _, err := tx.ExecContext(ctx, `UPDATE agent_org_people SET
			first_name=$3, last_name=$4, email=$5, phone=$6, title=$7, permission_set=$8, permissions=$9::jsonb,
			is_active=TRUE, updated_at=NOW() WHERE id=$1 AND org_id=$2`,
			id, org, firstName, lastName, email, phone, title, permissionSet, string(permsJSON)); err != nil {
			return nil, mapOrgPersonUniqueErr(err)
		}
	}
	row := tx.QueryRowContext(ctx, `SELECT `+orgPersonColumns+` FROM agent_org_people WHERE id=$1 AND org_id=$2`, id, org)
	created, err := scanOrgPerson(row)
	if err != nil {
		return nil, err
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}
	return created, nil
}

// CreateOrgPerson adds another person to the organization directory.
func (s *Store) CreateOrgPerson(ctx context.Context, p OrgPerson) (*OrgPerson, error) {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return nil, oerr
	}
	p.Phone = NormalizePhone(p.Phone)
	if p.Permissions == nil {
		p.Permissions = []string{}
	}
	permsJSON, _ := json.Marshal(p.Permissions)
	var id string
	err := s.DB.QueryRowContext(ctx, `INSERT INTO agent_org_people
		(org_id, first_name, last_name, email, phone, title, permission_set, permissions, is_active)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,TRUE) RETURNING id::text`,
		org, strings.TrimSpace(p.FirstName), strings.TrimSpace(p.LastName), strings.ToLower(strings.TrimSpace(p.Email)),
		p.Phone, strings.TrimSpace(p.Title), strings.TrimSpace(p.PermissionSet), string(permsJSON)).Scan(&id)
	if err != nil {
		return nil, mapOrgPersonUniqueErr(err)
	}
	return s.GetOrgPerson(ctx, uuid.MustParse(id))
}

// UpdateOrgPerson updates a directory person (never a linked login profile).
func (s *Store) UpdateOrgPerson(ctx context.Context, id uuid.UUID, p OrgPerson) (*OrgPerson, error) {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return nil, oerr
	}
	p.Phone = NormalizePhone(p.Phone)
	if p.Permissions == nil {
		p.Permissions = []string{}
	}
	permsJSON, _ := json.Marshal(p.Permissions)
	res, err := s.DB.ExecContext(ctx, `UPDATE agent_org_people SET
		first_name=$3, last_name=$4, email=$5, phone=$6, title=$7, permission_set=$8, permissions=$9::jsonb,
		updated_at=NOW() WHERE id=$1 AND org_id=$2 AND user_id IS NULL`,
		id, org, strings.TrimSpace(p.FirstName), strings.TrimSpace(p.LastName), strings.ToLower(strings.TrimSpace(p.Email)),
		p.Phone, strings.TrimSpace(p.Title), strings.TrimSpace(p.PermissionSet), string(permsJSON))
	if err != nil {
		return nil, mapOrgPersonUniqueErr(err)
	}
	if n, _ := res.RowsAffected(); n == 0 {
		// Either missing or linked to a login profile (use the profile endpoint).
		var linked bool
		err := s.DB.QueryRowContext(ctx, `SELECT user_id IS NOT NULL FROM agent_org_people WHERE id=$1 AND org_id=$2`, id, org).Scan(&linked)
		if err != nil {
			if IsNoRows(err) {
				return nil, ErrNotFound
			}
			return nil, err
		}
		if linked {
			return nil, errors.New("edit your own profile with Save profile")
		}
		return nil, ErrNotFound
	}
	return s.GetOrgPerson(ctx, id)
}

// DeleteOrgPerson removes an added directory person. Login-linked profile rows
// cannot be deleted here.
func (s *Store) DeleteOrgPerson(ctx context.Context, id uuid.UUID) error {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return oerr
	}
	res, err := s.DB.ExecContext(ctx, `DELETE FROM agent_org_people
		WHERE id = $1 AND org_id = $2 AND user_id IS NULL`, id, org)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		var linked bool
		err := s.DB.QueryRowContext(ctx, `SELECT user_id IS NOT NULL FROM agent_org_people WHERE id=$1 AND org_id=$2`, id, org).Scan(&linked)
		if err != nil {
			if IsNoRows(err) {
				return ErrNotFound
			}
			return err
		}
		if linked {
			return errors.New("you cannot remove your own profile")
		}
		return ErrNotFound
	}
	return nil
}

// CopyOrgPeopleToOrg replaces targetOrgID's people directory with a copy of
// sourceOrgID's directory. Used for the onboarding phone test workspace and
// when provisioning a new organization.
func (s *Store) CopyOrgPeopleToOrg(ctx context.Context, targetOrgID, sourceOrgID uuid.UUID) error {
	if targetOrgID == uuid.Nil || sourceOrgID == uuid.Nil {
		return ErrNoOrg
	}
	tx, err := s.DB.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()
	if _, err := tx.ExecContext(ctx, `DELETE FROM agent_org_people WHERE org_id = $1`, targetOrgID); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, `INSERT INTO agent_org_people
		(org_id, user_id, first_name, last_name, email, phone, title, permission_set, permissions, is_active, created_at, updated_at)
		SELECT $1, user_id, first_name, last_name, email, phone, title, permission_set, permissions, is_active, created_at, updated_at
		FROM agent_org_people WHERE org_id = $2 AND is_active = TRUE`, targetOrgID, sourceOrgID); err != nil {
		return mapOrgPersonUniqueErr(err)
	}
	return tx.Commit()
}

// CountOrgPeople returns the number of active people in the organization.
func (s *Store) CountOrgPeople(ctx context.Context) (int, error) {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return 0, oerr
	}
	var n int
	err := s.DB.QueryRowContext(ctx, `SELECT COUNT(*) FROM agent_org_people WHERE org_id=$1 AND is_active=TRUE`, org).Scan(&n)
	return n, err
}

// OrgProfileReady reports whether the organization has a saved operator
// profile (a login-linked active person with a phone number), matching the
// onboarding team step's done condition.
func (s *Store) OrgProfileReady(ctx context.Context) bool {
	org, oerr := OrgIDFrom(ctx)
	if oerr != nil {
		return false
	}
	var ok bool
	err := s.DB.QueryRowContext(ctx, `SELECT EXISTS(
		SELECT 1 FROM agent_org_people
		WHERE org_id = $1 AND is_active = TRUE AND user_id IS NOT NULL AND phone <> ''
	)`, org).Scan(&ok)
	return err == nil && ok
}
