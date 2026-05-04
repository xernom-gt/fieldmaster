-- 1. Enable RLS untuk semua tabel
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE courts ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;

-- 2. Hapus semua policy lama (jika ada) agar bersih
DROP POLICY IF EXISTS "Public access to tenants" ON tenants;
DROP POLICY IF EXISTS "Public access to courts" ON courts;
DROP POLICY IF EXISTS "Public access to members" ON members;
DROP POLICY IF EXISTS "Public access to bookings" ON bookings;
DROP POLICY IF EXISTS "Public access to pricing_rules" ON pricing_rules;

-- 3. Policy untuk Tenants (Hanya bisa akses tenant miliknya sendiri)
CREATE POLICY "Tenants isolated access" ON tenants
  FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

-- 4. Policy untuk Courts (Akses berdasarkan tenant_id milik user yang login)
CREATE POLICY "Courts isolated access" ON courts
  FOR ALL USING (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  ) WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  );

-- 5. Policy untuk Members
CREATE POLICY "Members isolated access" ON members
  FOR ALL USING (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  ) WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  );

-- 6. Policy untuk Bookings
CREATE POLICY "Bookings isolated access" ON bookings
  FOR ALL USING (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  ) WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  );

-- 7. Policy untuk Pricing Rules
CREATE POLICY "Pricing Rules isolated access" ON pricing_rules
  FOR ALL USING (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  ) WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  );
