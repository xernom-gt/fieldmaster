-- Supabase SQL Schema for FieldMaster SaaS

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Types
CREATE TYPE sport_type AS ENUM ('Badminton', 'Futsal', 'Basket', 'Tenis', 'Voli');
CREATE TYPE court_status AS ENUM ('active', 'maintenance', 'closed');
CREATE TYPE booking_status AS ENUM ('confirmed', 'pending', 'checkedin', 'completed', 'cancelled');
CREATE TYPE payment_method AS ENUM ('cash', 'qris', 'transfer', 'ewallet', 'deposit');
CREATE TYPE payment_status AS ENUM ('paid', 'dp', 'unpaid');
CREATE TYPE member_type AS ENUM ('regular', 'community');

-- 3. Create Tables

-- Tenants (GOR Locations)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    address TEXT,
    owner_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Courts (Fields)
CREATE TABLE courts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    sport sport_type NOT NULL,
    status court_status DEFAULT 'active',
    maintenance_note TEXT,
    price_per_hour INTEGER NOT NULL,
    color TEXT DEFAULT '#3b82f6',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Members
CREATE TABLE members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    type member_type DEFAULT 'regular',
    deposit_balance INTEGER DEFAULT 0,
    join_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    court_id UUID REFERENCES courts(id) ON DELETE CASCADE,
    member_id UUID REFERENCES members(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    date DATE NOT NULL,
    start_hour INTEGER NOT NULL,
    duration INTEGER NOT NULL,
    status booking_status DEFAULT 'pending',
    payment_method payment_method NOT NULL,
    payment_status payment_status DEFAULT 'unpaid',
    total_amount INTEGER NOT NULL,
    paid_amount INTEGER DEFAULT 0,
    notes TEXT,
    is_walk_in BOOLEAN DEFAULT FALSE,
    check_in_time TIMESTAMP WITH TIME ZONE,
    qr_code TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pricing Rules
CREATE TABLE pricing_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    sport TEXT DEFAULT 'all', -- 'all' or specific sport
    day_type TEXT NOT NULL, -- 'all', 'weekday', 'weekend'
    start_hour INTEGER NOT NULL,
    end_hour INTEGER NOT NULL,
    member_type TEXT DEFAULT 'all', -- 'all', 'regular', 'community'
    price_per_hour INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE courts ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;

-- 5. Policies (Tenant-Isolated: each user can only access their own GOR data)

CREATE POLICY "Tenants isolated access" ON tenants
  FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Courts isolated access" ON courts
  FOR ALL USING (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  ) WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  );

CREATE POLICY "Members isolated access" ON members
  FOR ALL USING (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  ) WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  );

CREATE POLICY "Bookings isolated access" ON bookings
  FOR ALL USING (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  ) WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  );

CREATE POLICY "Pricing Rules isolated access" ON pricing_rules
  FOR ALL USING (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  ) WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE owner_id = auth.uid())
  );
