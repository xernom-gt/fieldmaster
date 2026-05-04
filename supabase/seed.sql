-- Seed data for FieldMaster SaaS

-- 1. Create a Default Tenant (GOR Maju Jaya)
INSERT INTO tenants (id, name, address)
VALUES ('00000000-0000-0000-0000-000000000001', 'GOR Maju Jaya', 'Jl. Sudirman No. 123, Jakarta')
ON CONFLICT (id) DO NOTHING;

-- 2. Create Courts for the Tenant
INSERT INTO courts (id, tenant_id, name, sport, status, price_per_hour, color)
VALUES 
    ('c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Lapangan VIP Vinyl A', 'Badminton', 'active', 75000, '#3b82f6'),
    ('c2000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Lapangan VIP Vinyl B', 'Badminton', 'active', 75000, '#10b981'),
    ('c3000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Lapangan Standar C', 'Badminton', 'active', 50000, '#f59e0b'),
    ('c4000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Lapangan Futsal 1', 'Futsal', 'active', 150000, '#ef4444'),
    ('c5000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Lapangan Basket', 'Basket', 'maintenance', 200000, '#8b5cf6')
ON CONFLICT (id) DO NOTHING;

-- 3. Create Members
INSERT INTO members (id, tenant_id, name, phone, email, type, deposit_balance)
VALUES 
    ('m1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Budi Santoso', '081234567890', 'budi@email.com', 'regular', 500000),
    ('m2000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Komunitas Futsal Merdeka', '085678901234', 'merdeka@email.com', 'community', 2000000)
ON CONFLICT (id) DO NOTHING;

-- 4. Create Bookings for Today
-- Note: Replace CURRENT_DATE with your desired date if needed
INSERT INTO bookings (tenant_id, court_id, customer_name, customer_phone, date, start_hour, duration, status, payment_method, payment_status, total_amount, paid_amount, is_walk_in)
VALUES 
    ('00000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Hendra Kurniawan', '087890123456', CURRENT_DATE, 8, 2, 'confirmed', 'cash', 'paid', 150000, 150000, false),
    ('00000000-0000-0000-0000-000000000001', 'c2000000-0000-0000-0000-000000000002', 'Agus Prasetyo', '081212121212', CURRENT_DATE, 10, 1, 'checkedin', 'qris', 'paid', 75000, 75000, true),
    ('00000000-0000-0000-0000-000000000001', 'c3000000-0000-0000-0000-000000000003', 'Rina Wijaya', '083456789012', CURRENT_DATE, 15, 2, 'pending', 'transfer', 'dp', 100000, 50000, false);

-- 5. Create Pricing Rules
INSERT INTO pricing_rules (tenant_id, name, sport, day_type, start_hour, end_hour, member_type, price_per_hour)
VALUES 
    ('00000000-0000-0000-0000-000000000001', 'Promo Pagi Weekday', 'Badminton', 'weekday', 6, 12, 'all', 45000),
    ('00000000-0000-0000-0000-000000000001', 'Prime Time Malam', 'Badminton', 'all', 18, 23, 'all', 85000);
