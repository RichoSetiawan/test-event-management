-- Add city to email_blast_log for per-recipient location tracking
ALTER TABLE email_blast_log ADD COLUMN IF NOT EXISTS city VARCHAR(100);
