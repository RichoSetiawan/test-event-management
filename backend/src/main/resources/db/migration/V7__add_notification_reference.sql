-- Link notifications to their source (e.g. an Invitation) so accepting a
-- notification can drive the invitation flow.
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS reference_id BIGINT;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS reference_type VARCHAR(50);

CREATE INDEX IF NOT EXISTS idx_notification_reference ON notifications(reference_type, reference_id);
