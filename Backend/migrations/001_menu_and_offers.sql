CREATE TABLE categories (
  id          text PRIMARY KEY,
  title       text NOT NULL,
  description text NOT NULL,
  icon        text NOT NULL CHECK (icon IN ('cake', 'snack', 'cup', 'ice-cream', 'wrap')),
  badge_image text,
  badge_label text,
  sort_order  integer NOT NULL,
  is_active   boolean NOT NULL DEFAULT true,
  CHECK ((badge_image IS NULL) = (badge_label IS NULL))
);

CREATE TABLE menu_items (
  id              text PRIMARY KEY,
  category_id     text NOT NULL REFERENCES categories (id),
  name            text NOT NULL,
  price           numeric(10, 2) CHECK (price >= 0),
  unit            text,             -- 'pc' shows as "₹10/pc"; NULL shows the price alone
  image           text,             -- path under Frontend/public, or a full URL
  sort_order      integer NOT NULL,
  highlight_order integer,          -- set to show the item under "A few favourites"
  is_available    boolean NOT NULL DEFAULT true
);
CREATE INDEX menu_items_category_idx ON menu_items (category_id, sort_order);

-- 'main' is the banner and offer card; 'student' is the round badge on the video.
CREATE TABLE offers (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind           text NOT NULL CHECK (kind IN ('main', 'student')),
  item           text NOT NULL,
  price          numeric(10, 2) NOT NULL CHECK (price >= 0),
  audience       text,
  badge          text,
  schedule       text,
  schedule_short text,
  days           text[] CHECK (days <@ ARRAY['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']),
  condition      text,
  cta_label      text,
  category_id    text REFERENCES categories (id),
  is_active      boolean NOT NULL DEFAULT true,
  CHECK (kind <> 'student' OR audience IS NOT NULL),
  CHECK (kind <> 'main' OR num_nulls(badge, schedule, schedule_short, days, condition, cta_label) = 0)
);
-- The site has one place for each kind, so only one of each can be live.
CREATE UNIQUE INDEX offers_one_active_per_kind ON offers (kind) WHERE is_active;
