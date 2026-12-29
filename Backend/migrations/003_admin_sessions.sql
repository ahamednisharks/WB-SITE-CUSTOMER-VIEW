-- Who is signed in to the admin panel. The username and password are in Backend/.env.
CREATE TABLE admin_sessions (
  token_hash bytea PRIMARY KEY,  -- the token itself is only ever in the admin's browser
  expires_at timestamptz NOT NULL
);
