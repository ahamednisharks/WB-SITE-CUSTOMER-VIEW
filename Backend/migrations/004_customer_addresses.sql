-- Where a customer wants orders delivered. They can save several; one is the default.
CREATE TABLE customer_addresses (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  area        text NOT NULL,
  address     text NOT NULL,
  landmark    text NOT NULL,
  is_default  boolean NOT NULL DEFAULT false
);
CREATE INDEX customer_addresses_customer_idx ON customer_addresses (customer_id);
CREATE UNIQUE INDEX customer_addresses_one_default ON customer_addresses (customer_id) WHERE is_default;
