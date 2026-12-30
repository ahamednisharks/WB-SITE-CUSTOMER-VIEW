-- The shop's answer to an order, given in the admin panel.
ALTER TABLE orders ADD COLUMN status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'rejected'));
