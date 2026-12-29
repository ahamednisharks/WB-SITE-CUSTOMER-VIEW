-- People who have signed in with Google. Firebase holds the login itself.
CREATE TABLE customers (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  firebase_uid   text NOT NULL UNIQUE,  -- the only column used to find an account
  email          text NOT NULL,         -- not unique: Firebase owns identity, this is a copy
  name           text,
  phone          text CHECK (phone ~ '^[6-9][0-9]{9}$'),  -- optional contact number, no +91
  phone_verified boolean NOT NULL DEFAULT false,          -- typed in by the customer, never checked by SMS
  created_at     timestamptz NOT NULL DEFAULT now(),
  last_login_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (phone IS NOT NULL OR NOT phone_verified)
);
