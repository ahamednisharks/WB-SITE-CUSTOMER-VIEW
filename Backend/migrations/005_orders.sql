-- Orders placed on the website. Everything is copied in, so later changes to the
-- menu, or to the customer's details, never change an old order.
CREATE TABLE orders (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- the order number
  customer_id integer REFERENCES customers (id) ON DELETE SET NULL,
  request_id  text NOT NULL,            -- made up by the website, so a retry can't order twice
  name        text NOT NULL,
  phone       text NOT NULL,            -- 10 digits, no +91
  area        text NOT NULL,
  address     text NOT NULL,
  landmark    text NOT NULL,
  total       numeric(12, 2) NOT NULL,  -- leaves out items without a price
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (customer_id, request_id)
);

CREATE TABLE order_items (
  order_id integer NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  position integer NOT NULL,
  item_id  text NOT NULL,               -- the menu item it was; not a foreign key, so the menu stays free to change
  name     text NOT NULL,
  price    numeric(10, 2),              -- for one; NULL means "ask for price"
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  PRIMARY KEY (order_id, position)
);
