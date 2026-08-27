-- Email blast: store per-recipient unique QR token so history can re-display it
ALTER TABLE email_blast_log ADD COLUMN IF NOT EXISTS qr_token VARCHAR(512);

-- Bookings: payment/marketing restructure
-- DP optional for all (enforced per-product in service layer); plafon & tenor new
ALTER TABLE bookings ALTER COLUMN nominal_dp DROP NOT NULL;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS plafon_pembiayaan NUMERIC(18,2);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS tenor_pengajuan INT;
