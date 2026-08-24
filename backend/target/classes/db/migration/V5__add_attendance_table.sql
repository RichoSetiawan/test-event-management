CREATE TABLE IF NOT EXISTS attendance (
    id BIGSERIAL PRIMARY KEY,
    event_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255),
    customer_city VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'HADIR',
    scan_method VARCHAR(50),
    scanned_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT fk_attendance_event FOREIGN KEY (event_id) REFERENCES events(id),
    CONSTRAINT fk_attendance_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT uk_attendance_event_customer UNIQUE (event_id, customer_id)
);

CREATE INDEX IF NOT EXISTS idx_attendance_event ON attendance(event_id);
CREATE INDEX IF NOT EXISTS idx_attendance_customer ON attendance(customer_id);
