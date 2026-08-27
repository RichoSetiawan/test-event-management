-- Enhanced RBAC: Add SUPER_ADMIN, SYAO roles support
ALTER TABLE customers ADD COLUMN IF NOT EXISTS ktp_image BYTEA;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS assigned_city VARCHAR(100);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;

-- Event images
ALTER TABLE events ADD COLUMN IF NOT EXISTS image BYTEA;
ALTER TABLE events ADD COLUMN IF NOT EXISTS created_by BIGINT;

-- SYAO Feedback (SuperAdmin gives feedback to SYAO)
CREATE TABLE IF NOT EXISTS syao_feedback (
    id BIGSERIAL PRIMARY KEY,
    syao_id BIGINT NOT NULL,
    admin_id BIGINT NOT NULL,
    feedback_text TEXT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_feedback_syao FOREIGN KEY (syao_id) REFERENCES customers(id),
    CONSTRAINT fk_feedback_admin FOREIGN KEY (admin_id) REFERENCES customers(id)
);

-- SYAO Awards (SuperAdmin gives awards to SYAO)
CREATE TABLE IF NOT EXISTS syao_awards (
    id BIGSERIAL PRIMARY KEY,
    syao_id BIGINT NOT NULL,
    admin_id BIGINT NOT NULL,
    award_title VARCHAR(255) NOT NULL,
    award_description TEXT,
    award_icon VARCHAR(50) DEFAULT 'trophy',
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_award_syao FOREIGN KEY (syao_id) REFERENCES customers(id),
    CONSTRAINT fk_award_admin FOREIGN KEY (admin_id) REFERENCES customers(id)
);

-- Email blast log (track blast results)
CREATE TABLE IF NOT EXISTS email_blast_log (
    id BIGSERIAL PRIMARY KEY,
    event_id BIGINT NOT NULL,
    syao_id BIGINT,
    recipient_name VARCHAR(255) NOT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    error_message TEXT,
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_blast_event FOREIGN KEY (event_id) REFERENCES events(id),
    CONSTRAINT fk_blast_syao FOREIGN KEY (syao_id) REFERENCES customers(id)
);

CREATE INDEX IF NOT EXISTS idx_blast_event ON email_blast_log(event_id);
CREATE INDEX IF NOT EXISTS idx_blast_syao ON email_blast_log(syao_id);
CREATE INDEX IF NOT EXISTS idx_feedback_syao ON syao_feedback(syao_id);
CREATE INDEX IF NOT EXISTS idx_awards_syao ON syao_awards(syao_id);

-- Seed SYAO users
INSERT INTO customers (full_name, email, phone, city, is_repeat_order, username, password_hash, role, assigned_city)
VALUES
    ('SYAO Jakarta', 'syao.jakarta@hajjtravel.com', '081234567890', 'Jakarta', false, 'syao_jakarta', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'SYAO', 'Jakarta'),
    ('SYAO Surabaya', 'syao.surabaya@hajjtravel.com', '081234567891', 'Surabaya', false, 'syao_surabaya', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'SYAO', 'Surabaya'),
    ('SYAO Bogor', 'syao.bogor@hajjtravel.com', '081234567892', 'Bogor', false, 'syao_bogor', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'SYAO', 'Bogor'),
    ('SYAO Depok', 'syao.depok@hajjtravel.com', '081234567893', 'Depok', false, 'syao_depok', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'SYAO', 'Depok'),
    ('Super Admin', 'superadmin@hajjtravel.com', '080000000001', 'Jakarta', false, 'superadmin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'SUPER_ADMIN', NULL)
ON CONFLICT (username) DO NOTHING;
