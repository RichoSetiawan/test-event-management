-- Seed Customers
INSERT INTO customers (full_name, email, phone, city, is_repeat_order) VALUES
('Ahmad Rizky', 'ahmad@gmail.com', '081234567890', 'Jakarta', false),
('Siti Nurhaliza', 'siti@gmail.com', '081234567891', 'Jakarta', true),
('Budi Santoso', 'budi@gmail.com', '081234567892', 'Surabaya', false),
('Dewi Lestari', 'dewi@gmail.com', '081234567893', 'Surabaya', true),
('Muhammad Fadil', 'fadil@gmail.com', '081234567894', 'Jakarta', false),
('Aisyah Putri', 'aisyah@gmail.com', '081234567895', 'Jakarta', true),
('Hendra Wijaya', 'hendra@gmail.com', '081234567896', 'Surabaya', false),
('Fatimah Azzahra', 'fatimah@gmail.com', '081234567897', 'Jakarta', false),
('Rizal Ramadhan', 'rizal@gmail.com', '081234567898', 'Surabaya', true),
('Nurul Hidayah', 'nurul@gmail.com', '081234567899', 'Jakarta', true);

-- Seed Events
INSERT INTO events (title, description, event_date, location, target_city, target_repeat_order_only, status) VALUES
('Promo Umroh Ramadhan 2024', 'Promo spesial umroh di bulan Ramadhan dengan harga terjangkau', '2024-03-15 09:00:00', 'Jakarta Convention Center', 'Jakarta', false, 'ACTIVE'),
('Bundling Haji Reguler 2025', 'Paket lengkap keberangkatan haji reguler tahun 2025', '2024-04-20 14:00:00', 'Hotel Sheraton Surabaya', 'Surabaya', true, 'ACTIVE'),
('Travel Haji Khusus Premium', 'Paket haji khusus dengan layanan premium dan vip', '2024-05-10 10:00:00', 'The Ritz-Carlton Jakarta', 'Jakarta', true, 'ACTIVE');

-- Seed initial invitations
INSERT INTO invitations (event_id, customer_id, status) VALUES
(1, 1, 'PENDING'),
(1, 2, 'ACCEPTED'),
(1, 5, 'PENDING'),
(1, 6, 'ACCEPTED'),
(1, 8, 'PENDING'),
(1, 10, 'ACCEPTED'),
(2, 3, 'PENDING'),
(2, 4, 'ACCEPTED'),
(2, 7, 'PENDING'),
(2, 9, 'ACCEPTED'),
(3, 2, 'ACCEPTED'),
(3, 6, 'ACCEPTED'),
(3, 10, 'ACCEPTED');

-- Seed Bookings
INSERT INTO bookings (customer_id, event_id, product_type, nominal_dp, admin_fee_status, status) VALUES
(2, 1, 'UMROH', 5000000.00, 'SUDAH', 'ACCEPTED'),
(4, 2, 'HAJI_REGULER', 25000000.00, 'BELUM', 'ACCEPTED'),
(6, 3, 'HAJI_KHUSUS', 50000000.00, 'SUDAH', 'PENDING'),
(9, 2, 'HAJI_REGULER', 25000000.00, 'BELUM', 'HOLD'),
(10, 3, 'HAJI_KHUSUS', 50000000.00, 'SUDAH', 'ACCEPTED');

-- Seed Notifications
INSERT INTO notifications (customer_id, title, message, type) VALUES
(1, 'Undangan Event', 'Anda diundang ke Promo Umroh Ramadhan 2024!', 'INVITATION'),
(2, 'Undangan Event', 'Anda diundang ke Promo Umroh Ramadhan 2024!', 'INVITATION'),
(3, 'Undangan Event', 'Anda diundang ke Bundling Haji Reguler 2025!', 'INVITATION'),
(4, 'Undangan Event', 'Anda diundang ke Bundling Haji Reguler 2025!', 'INVITATION'),
(5, 'Undangan Event', 'Anda diundang ke Promo Umroh Ramadhan 2024!', 'INVITATION'),
(6, 'Undangan Event', 'Anda diundang ke Promo Umroh Ramadhan 2024!', 'INVITATION');
