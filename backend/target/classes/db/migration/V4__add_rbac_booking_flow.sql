-- Add auth fields to customers
ALTER TABLE customers ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'CUSTOMER';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) DEFAULT '';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS username VARCHAR(100);

-- Generate unique usernames from full_name
UPDATE customers SET username = LOWER(REPLACE(full_name, ' ', '')) || '_' || id WHERE username IS NULL;

-- Make username unique and not null
ALTER TABLE customers ALTER COLUMN username SET NOT NULL;
ALTER TABLE customers ADD CONSTRAINT uk_customer_username UNIQUE (username);

-- Add booking response fields
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS customer_response VARCHAR(20) DEFAULT 'PENDING';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS response_reason TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS responded_at TIMESTAMP;

-- Geotargeted events
UPDATE events SET target_city = 'Jakarta' WHERE id IN (1, 3);
UPDATE events SET target_city = 'Surabaya' WHERE id = 2;
