-- ==============================================================================
-- THARUN LOGISTICS & THARUN EXPRESS LOGISTICS: COMPLETE SUPABASE DATABASE SETUP
-- Master SQL Setup Script for Live PostgreSQL Database
-- Operating Firm 1: Tharun Logistics (GSTIN: 33GUPS2382N1ZF)
-- Operating Firm 2: Tharun Express Logistics (GSTIN: 33GWYPP4027A1ZD)
-- ==============================================================================
-- Instructions:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard/project/nnzsdtgaymvzijzfbgvb
-- 2. Click on "SQL Editor" on the left navigation menu.
-- 3. Click "New Query", paste the entire contents of this file, and click "Run" (Ctrl + Enter).
-- ==============================================================================

-- 1. ENABLE REQUIRED EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. CREATE MASTER TABLES
-- ==============================================================================

-- Table 1: COMPANY SETTINGS
CREATE TABLE IF NOT EXISTS company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL DEFAULT 'Tharun Logistics',
  short_name text DEFAULT 'Tharun Logistics',
  address text NOT NULL DEFAULT 'Head Office: S NO.486/1A2, BALAJI NAGAR, Hosur, Tamil Nadu - 635126',
  email text NOT NULL DEFAULT 'info@tharunlogistics.co.in',
  phone text NOT NULL DEFAULT '9003468631',
  gstin text NOT NULL UNIQUE,
  sac_code text NOT NULL DEFAULT '9965',
  branch_state text NOT NULL DEFAULT 'TAMIL NADU',
  pan text NOT NULL DEFAULT 'BIQPR2965E',
  default_gst_percent numeric(5,2) DEFAULT 5.00,
  invoice_prefix text DEFAULT 'TL-26-27/',
  tagline text DEFAULT 'TRUST • TRANSPORT • TOGETHER',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table 2: APP USERS & AUTHENTICATION
CREATE TABLE IF NOT EXISTS app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL UNIQUE,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  phone text,
  role text NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff', 'accountant', 'operator')),
  operating_gstin text NOT NULL DEFAULT '33GUPS2382N1ZF',
  is_active boolean DEFAULT true,
  assigned_modules text[] DEFAULT ARRAY['new-trip', 'direct-invoice', 'status-board', 'invoices', 'clients', 'vehicles', 'reports', 'payments', 'settings'],
  assigned_company_ids text[] DEFAULT ARRAY[]::text[],
  assigned_company_name text DEFAULT 'All Companies',
  last_login timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table 3: CLIENT DIRECTORY (Shippers & Consignees)
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_gstin text NOT NULL DEFAULT '33GUPS2382N1ZF',
  company_name text DEFAULT 'Tharun Logistics',
  name text NOT NULL,
  address text,
  gstin text,
  pan text,
  state text DEFAULT 'TAMIL NADU',
  phone text,
  email text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Table 4: FLEET VEHICLES
CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_gstin text NOT NULL DEFAULT '33GUPS2382N1ZF',
  company_name text DEFAULT 'Tharun Logistics',
  vehicle_number text NOT NULL UNIQUE,
  truck_number text,
  vehicle_type text,
  truck_type text,
  owner_name text,
  owner_phone text,
  driver_name text,
  driver_phone text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Table 5: GST TAX INVOICES (SAC 9965 Compliant)
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_gstin text NOT NULL DEFAULT '33GUPS2382N1ZF',
  company_name text DEFAULT 'Tharun Logistics',
  invoice_number text NOT NULL UNIQUE,
  client_id uuid REFERENCES clients(id) ON DELETE RESTRICT,
  invoice_date date NOT NULL DEFAULT current_date,
  sub_total numeric(12,2) NOT NULL DEFAULT 0,
  gst_percent numeric(5,2) NOT NULL DEFAULT 5.00,
  gst_amount numeric(12,2) GENERATED ALWAYS AS (round((sub_total * gst_percent / 100)::numeric, 2)) STORED,
  net_amount numeric(12,2) GENERATED ALWAYS AS (sub_total) STORED,
  reverse_charge boolean DEFAULT true,
  is_direct boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Table 6: TRIPS & CONSIGNMENT REGISTRY (LR Bookings)
CREATE TABLE IF NOT EXISTS trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_gstin text NOT NULL DEFAULT '33GUPS2382N1ZF',
  company_name text DEFAULT 'Tharun Logistics',
  load_id text NOT NULL UNIQUE,
  lr_number text,
  loading_date date NOT NULL DEFAULT current_date,
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE RESTRICT,
  client_id uuid REFERENCES clients(id) ON DELETE RESTRICT,
  delivery_type text DEFAULT 'DOOR DELIVERY',
  eway_bill_no text,
  eway_bill_date date,
  package_type text DEFAULT 'Box',
  shipping_address text,
  from_location text NOT NULL,
  to_location text NOT NULL,
  consignor text,
  consignee text,
  invoice_no_ref text,
  invoice_number text,
  invoice_value numeric(12,2) DEFAULT 0,
  packages text,
  description text,
  actual_weight numeric(10,2),
  charged_weight numeric(10,2),
  unit_type text DEFAULT 'MT',
  custom_unit text,
  rate numeric(10,2),
  vehicle_rate numeric(10,2),
  has_loading_unloading text DEFAULT 'no',
  loading_unloading_amount numeric(10,2) DEFAULT 0,
  other_charges jsonb DEFAULT '[]'::jsonb,
  freight_amount numeric(12,2) NOT NULL DEFAULT 0,
  vehicle_freight numeric(12,2) NOT NULL DEFAULT 0,
  profit numeric(12,2) GENERATED ALWAYS AS (round((freight_amount - vehicle_freight)::numeric, 2)) STORED,
  status text NOT NULL DEFAULT 'booked' CHECK (status IN ('booked','in_transit','completed')),
  private_mark text,
  lr_file_url text,
  received_copy_url text,
  invoiced boolean DEFAULT false,
  invoice_id uuid REFERENCES invoices(id) ON DELETE SET NULL,
  payment_status text DEFAULT 'pending',
  advance_paid numeric(12,2) DEFAULT 0,
  total_paid_amount numeric(12,2) DEFAULT 0,
  balance_amount numeric(12,2) DEFAULT 0,
  entry_type text DEFAULT 'standard',
  is_direct_invoice boolean DEFAULT false,
  direct_invoice_number text,
  created_at timestamptz DEFAULT now()
);

-- Table 7: PAYMENTS & FREIGHT LEDGER
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_gstin text NOT NULL DEFAULT '33GUPS2382N1ZF',
  company_name text DEFAULT 'Tharun Logistics',
  trip_id uuid REFERENCES trips(id) ON DELETE SET NULL,
  invoice_id uuid REFERENCES invoices(id) ON DELETE SET NULL,
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  load_id text,
  lr_number text,
  total_freight numeric(12,2) NOT NULL DEFAULT 0,
  payment_type text NOT NULL CHECK (payment_type IN ('advance', 'half_payment', 'full_payment')),
  payment_mode text NOT NULL CHECK (payment_mode IN ('cash', 'online')),
  amount numeric(12,2) NOT NULL DEFAULT 0,
  payer_name text,
  utr_number text,
  payment_date date NOT NULL DEFAULT current_date,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Table 8: USER LOGS & AUDIT TRAIL
CREATE TABLE IF NOT EXISTS user_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text,
  user_name text NOT NULL,
  user_email text,
  user_role text DEFAULT 'staff',
  action text NOT NULL,
  module text NOT NULL,
  description text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  company_gstin text DEFAULT '33GUPS2382N1ZF',
  company_name text DEFAULT 'Tharun Logistics',
  created_at timestamptz DEFAULT now()
);

-- ==============================================================================
-- 3. ENSURE COLUMNS EXIST (NON-DESTRUCTIVE SAFE ALTERS)
-- ==============================================================================
ALTER TABLE trips 
  ADD COLUMN IF NOT EXISTS company_gstin text DEFAULT '33GUPS2382N1ZF',
  ADD COLUMN IF NOT EXISTS company_name text DEFAULT 'Tharun Logistics',
  ADD COLUMN IF NOT EXISTS delivery_type text DEFAULT 'DOOR DELIVERY',
  ADD COLUMN IF NOT EXISTS eway_bill_no text,
  ADD COLUMN IF NOT EXISTS eway_bill_date date,
  ADD COLUMN IF NOT EXISTS package_type text DEFAULT 'Box',
  ADD COLUMN IF NOT EXISTS shipping_address text,
  ADD COLUMN IF NOT EXISTS invoice_number text,
  ADD COLUMN IF NOT EXISTS invoice_value numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS private_mark text,
  ADD COLUMN IF NOT EXISTS received_copy_url text,
  ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS advance_paid numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_paid_amount numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS balance_amount numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS entry_type text DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS is_direct_invoice boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS direct_invoice_number text;

ALTER TABLE vehicles 
  ADD COLUMN IF NOT EXISTS truck_number text,
  ADD COLUMN IF NOT EXISTS truck_type text,
  ADD COLUMN IF NOT EXISTS driver_name text,
  ADD COLUMN IF NOT EXISTS driver_phone text;

ALTER TABLE company_settings
  ADD COLUMN IF NOT EXISTS short_name text DEFAULT 'Tharun Logistics';

-- ==============================================================================
-- 4. CREATE HIGH PERFORMANCE QUERY INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_trips_company_gstin ON trips(company_gstin);
CREATE INDEX IF NOT EXISTS idx_trips_status ON trips(status);
CREATE INDEX IF NOT EXISTS idx_trips_lr_number ON trips(lr_number);
CREATE INDEX IF NOT EXISTS idx_trips_eway_bill_no ON trips(eway_bill_no);
CREATE INDEX IF NOT EXISTS idx_trips_loading_date ON trips(loading_date DESC);
CREATE INDEX IF NOT EXISTS idx_trips_client_id ON trips(client_id);
CREATE INDEX IF NOT EXISTS idx_trips_vehicle_id ON trips(vehicle_id);

CREATE INDEX IF NOT EXISTS idx_clients_company_gstin ON clients(company_gstin);
CREATE INDEX IF NOT EXISTS idx_vehicles_company_gstin ON vehicles(company_gstin);
CREATE INDEX IF NOT EXISTS idx_invoices_company_gstin ON invoices(company_gstin);
CREATE INDEX IF NOT EXISTS idx_payments_company_gstin ON payments(company_gstin);
CREATE INDEX IF NOT EXISTS idx_payments_trip_id ON payments(trip_id);
CREATE INDEX IF NOT EXISTS idx_app_users_operating_gstin ON app_users(operating_gstin);
CREATE INDEX IF NOT EXISTS idx_user_logs_company_gstin ON user_logs(company_gstin);
CREATE INDEX IF NOT EXISTS idx_user_logs_created_at ON user_logs(created_at DESC);

-- ==============================================================================
-- 5. STORAGE BUCKET FOR LR & RECEIVED COPY (POD) UPLOADS
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('lr-uploads', 'lr-uploads', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public Access lr-uploads" ON storage.objects;
CREATE POLICY "Public Access lr-uploads" ON storage.objects 
  FOR ALL USING (bucket_id = 'lr-uploads') WITH CHECK (bucket_id = 'lr-uploads');

-- ==============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Enable all access on company_settings" ON company_settings;
CREATE POLICY "Enable all access on company_settings" ON company_settings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access on app_users" ON app_users;
CREATE POLICY "Enable all access on app_users" ON app_users FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access on clients" ON clients;
CREATE POLICY "Enable all access on clients" ON clients FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access on vehicles" ON vehicles;
CREATE POLICY "Enable all access on vehicles" ON vehicles FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access on invoices" ON invoices;
CREATE POLICY "Enable all access on invoices" ON invoices FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access on trips" ON trips;
CREATE POLICY "Enable all access on trips" ON trips FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access on payments" ON payments;
CREATE POLICY "Enable all access on payments" ON payments FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access on user_logs" ON user_logs;
CREATE POLICY "Enable all access on user_logs" ON user_logs FOR ALL USING (true) WITH CHECK (true);

-- ==============================================================================
-- 7. AUTHENTICATION STORED PROCEDURES
-- ==============================================================================

-- Stored Procedure: Verify Login
DROP FUNCTION IF EXISTS verify_app_user_login(text, text);

CREATE OR REPLACE FUNCTION verify_app_user_login(
  p_identifier text,
  p_password text
) RETURNS TABLE (
  id uuid,
  username text,
  email text,
  full_name text,   
  role text,
  is_active boolean,
  assigned_modules text[],
  assigned_company_ids text[],
  assigned_company_name text,
  operating_gstin text
) AS $$
BEGIN
  UPDATE app_users au
  SET last_login = now()
  WHERE (lower(au.email) = lower(trim(p_identifier)) or lower(au.username) = lower(trim(p_identifier)))
    AND au.password_hash = crypt(p_password, au.password_hash)
    AND au.is_active = true;

  RETURN QUERY
  SELECT 
    u.id, 
    u.username, 
    u.email, 
    u.full_name, 
    u.role, 
    u.is_active,
    COALESCE(u.assigned_modules, ARRAY['new-trip', 'direct-invoice', 'status-board', 'invoices', 'clients', 'vehicles', 'reports', 'payments', 'settings'])::text[],
    COALESCE(u.assigned_company_ids, ARRAY[]::text[])::text[],
    COALESCE(u.assigned_company_name, 'All Companies')::text,
    COALESCE(u.operating_gstin, '33GUPS2382N1ZF')::text
  FROM app_users u
  WHERE (lower(u.email) = lower(trim(p_identifier)) or lower(u.username) = lower(trim(p_identifier)))
    AND u.password_hash = crypt(p_password, u.password_hash)
    AND u.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Stored Procedure: Register New User
DROP FUNCTION IF EXISTS register_app_user(text, text, text, text, text, text, text[], text[], text[], text);

CREATE OR REPLACE FUNCTION register_app_user(
  p_username text,
  p_email text,
  p_password text,
  p_full_name text,
  p_role text DEFAULT 'staff',
  p_phone text DEFAULT NULL,
  p_assigned_modules text[] DEFAULT ARRAY['new-trip', 'direct-invoice', 'status-board', 'invoices', 'clients', 'vehicles', 'reports', 'settings'],
  p_assigned_company_ids text[] DEFAULT ARRAY[]::text[],
  p_assigned_company_name text DEFAULT 'All Companies',
  p_operating_gstin text DEFAULT '33GUPS2382N1ZF'
) RETURNS uuid AS $$
DECLARE
  v_user_id uuid;
BEGIN
  INSERT INTO app_users (
    username, email, password_hash, full_name, role, phone, 
    assigned_modules, assigned_company_ids, assigned_company_name, operating_gstin
  )
  VALUES (
    lower(trim(p_username)),
    lower(trim(p_email)),
    crypt(p_password, gen_salt('bf', 10)),
    p_full_name,
    p_role,
    p_phone,
    p_assigned_modules,
    p_assigned_company_ids,
    p_assigned_company_name,
    p_operating_gstin
  )
  RETURNING id INTO v_user_id;
  RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Stored Procedure: Change Password
DROP FUNCTION IF EXISTS change_app_user_password(text, text);

CREATE OR REPLACE FUNCTION change_app_user_password(
  p_email text,
  p_new_password text
) RETURNS boolean AS $$
BEGIN
  UPDATE app_users
  SET 
    password_hash = crypt(p_new_password, gen_salt('bf', 10)),
    updated_at = now()
  WHERE lower(email) = lower(trim(p_email));
  
  RETURN found;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 8. INITIAL SEED DATA (POPULATES YOUR EMPTY DATABASE)
-- ==============================================================================

-- [A] Operating Company Profiles (Tharun Logistics & Tharun Express Logistics)
INSERT INTO company_settings (id, company_name, short_name, address, email, phone, gstin, sac_code, branch_state, pan, default_gst_percent, invoice_prefix, tagline)
VALUES 
  ('f0000000-0000-0000-0000-000000000001', 'Tharun Logistics', 'Tharun Logistics', 'Head Office: S NO.486/1A2, BALAJI NAGAR, Hosur, Tamil Nadu - 635126', 'info@tharunlogistics.co.in', '9003468631', '33GUPS2382N1ZF', '9965', 'TAMIL NADU', 'BIQPR2965E', 5.00, 'TL-26-27/', 'TRUST • TRANSPORT • TOGETHER'),
  ('f0000000-0000-0000-0000-000000000002', 'Tharun Express Logistics', 'Tharun Express', 'Attibele Cargo Hub: Survey No. 44/2, Attibele-Hosur National Highway, Hosur - 635130', 'express@tharunlogistics.co.in', '9698389111', '33GWYPP4027A1ZD', '9965', 'TAMIL NADU', 'GWYPP4027A', 5.00, 'TEL-26-27/', 'FAST • RELIABLE • SECURE')
ON CONFLICT (gstin) DO UPDATE SET
  company_name = EXCLUDED.company_name,
  short_name = EXCLUDED.short_name,
  address = EXCLUDED.address,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone;

-- [B] Admin & Staff Users (Password: Admin@123 / Manager@123 / Staff@123)
INSERT INTO app_users (username, email, password_hash, full_name, phone, role, operating_gstin)
VALUES 
  ('admin', 'admin@tharunlogistics.com', crypt('Admin@123', gen_salt('bf', 10)), 'Tharun Logistics Admin', '9003468631', 'admin', '33GUPS2382N1ZF'),
  ('manager', 'manager@tharunlogistics.com', crypt('Manager@123', gen_salt('bf', 10)), 'Tharun Dispatch Manager', '9845012345', 'manager', '33GUPS2382N1ZF'),
  ('staff', 'staff@tharunlogistics.com', crypt('Staff@123', gen_salt('bf', 10)), 'Tharun Booking Staff', '9443012345', 'staff', '33GUPS2382N1ZF'),
  ('srl_manager', 'express@tharunlogistics.com', crypt('Manager@123', gen_salt('bf', 10)), 'Tharun Express Manager', '9698389111', 'manager', '33GWYPP4027A1ZD')
ON CONFLICT (email) DO NOTHING;

-- [C] Clients Directory
INSERT INTO clients (id, name, address, gstin, pan, state, phone, email, is_active, company_gstin, company_name)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Madura Steel Industries Pvt Ltd', 'Chettinaickenpatty, Dindigul - 624004, Tamil Nadu', '33AAGCM4323F1ZV', 'AAGCM4323F', 'TAMIL NADU', '9442123456', 'dispatch@madurasteel.com', true, '33GUPS2382N1ZF', 'Tharun Logistics'),
  ('a0000000-0000-0000-0000-000000000002', 'IBCC Industries (India) Pvt Ltd', 'Plot No 15 & 16, SIPCOT Industrial Complex, Hosur - 635109', '33AAFCI5058Q1Z3', 'AAFCI5058Q', 'TAMIL NADU', '04344-278900', 'logistics@ibccindustries.com', true, '33GUPS2382N1ZF', 'Tharun Logistics'),
  ('a0000000-0000-0000-0000-000000000003', 'Ashirvad Pipes Pvt Ltd', 'Plot 32 - WH, Attibele Hobli, Anekal, Bangalore - 562107', '29AABCA7061K1ZH', 'AABCA7061K', 'KARNATAKA', '080-27847000', 'dispatch@ashirvadpipes.com', true, '33GUPS2382N1ZF', 'Tharun Logistics'),
  ('a0000000-0000-0000-0000-000000000101', 'Tharun Express Attibele Cargo Hub', 'Survey No. 44/2, Attibele-Hosur National Highway, Hosur - 635130', '33GWYPP4027A1ZD', 'GWYPP4027A', 'TAMIL NADU', '9944121306', 'express@tharunlogistics.co.in', true, '33GWYPP4027A1ZD', 'Tharun Express Logistics'),
  ('a0000000-0000-0000-0000-000000000102', 'Hosur Precision Auto Components Ltd', 'Phase II, SIPCOT Industrial Complex, Mornapalli, Hosur - 635109', '33AABCH8877K1ZZ', 'AABCH8877K', 'TAMIL NADU', '04344-278900', 'logistics@hosurprecision.com', true, '33GWYPP4027A1ZD', 'Tharun Express Logistics')
ON CONFLICT (id) DO NOTHING;

-- [D] Fleet Vehicles
INSERT INTO vehicles (id, vehicle_number, truck_number, vehicle_type, truck_type, owner_name, owner_phone, is_active, company_gstin, company_name)
VALUES
  ('b0000000-0000-0000-0000-000000000001', 'TN 28 CY 2652', 'TN 28 CY 2652', '19FT-SA-IIMT', '19FT-SA-IIMT', 'Kandasamy Transport', '9003468631', true, '33GUPS2382N1ZF', 'Tharun Logistics'),
  ('b0000000-0000-0000-0000-000000000002', 'TN 70 AX 9922', 'TN 70 AX 9922', '22FT-TB-10MT', '22FT-TB-10MT', 'Tharun Roadlines', '9845123456', true, '33GUPS2382N1ZF', 'Tharun Logistics'),
  ('b0000000-0000-0000-0000-000000000003', 'TN 70 AP 3051', 'TN 70 AP 3051', '14FT-LCV-4 MT', '14FT-LCV-4 MT', 'Murugan Lorry Service', '9443012345', true, '33GUPS2382N1ZF', 'Tharun Logistics'),
  ('b0000000-0000-0000-0000-000000000004', 'KA 01 AB 5401', 'KA 01 AB 5401', '19FT-SA-IIMT', '19FT-SA-IIMT', 'Suresh Roadways', '9845012345', true, '33GUPS2382N1ZF', 'Tharun Logistics'),
  ('b0000000-0000-0000-0000-000000000005', 'KA 53 B 3784', 'KA 53 B 3784', '20FT Container Eicher', '20FT Container Eicher', 'Manjunath Carriers', '9845098765', true, '33GUPS2382N1ZF', 'Tharun Logistics'),
  ('b0000000-0000-0000-0000-000000000101', 'TN 24 AB 5511', 'TN 24 AB 5511', '32FT Multi-Axle Truck', '32FT Multi-Axle Truck', 'Hosur Heavy Carriers', '9698389111', true, '33GWYPP4027A1ZD', 'Tharun Express Logistics')
ON CONFLICT (vehicle_number) DO NOTHING;

-- [E] Consignment Bookings (Trips with LR and E-Way Bill)
INSERT INTO trips (
  id, load_id, lr_number, loading_date, vehicle_id, client_id,
  delivery_type, eway_bill_no, eway_bill_date, package_type,
  from_location, to_location, consignor, consignee,
  packages, description, actual_weight, charged_weight, rate,
  freight_amount, vehicle_freight, status, invoiced,
  payment_status, advance_paid, total_paid_amount, balance_amount,
  company_gstin, company_name
)
VALUES
  (
    'c0000000-0000-0000-0000-000000000001', '3301292', '3301292', current_date,
    'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001',
    'DOOR DELIVERY', '331029481902', current_date, 'Box',
    'Dindigul', 'Hosur', 'Madura Steel Industries Pvt Ltd', 'IBCC Industries (India) Pvt Ltd',
    '15 Boxes', 'Casting Material Components', 2500, 2500, 18500,
    18500.00, 15500.00, 'in_transit', false,
    'advance', 5000.00, 5000.00, 13500.00,
    '33GUPS2382N1ZF', 'Tharun Logistics'
  ),
  (
    'c0000000-0000-0000-0000-000000000002', '3301291', '3301291', current_date - 1,
    'b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000003',
    'THIRD PARTY', '291039847192', current_date - 1, 'Bundle',
    'Bangalore', 'Hosur', 'Ashirvad Pipes Pvt Ltd', 'Local Depot Warehouse',
    '40 Bundles', 'CPVC Industrial Fitting Boxes', 3500, 3500, 12000,
    12000.00, 10000.00, 'completed', false,
    'full_payment', 12000.00, 12000.00, 0.00,
    '33GUPS2382N1ZF', 'Tharun Logistics'
  ),
  (
    'c0000000-0000-0000-0000-000000000003', '3301290', '3301290', current_date - 2,
    'b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002',
    'DOOR DELIVERY', '331089241940', current_date - 2, 'Box',
    'Hosur', 'Salem', 'IBCC Industries (India) Pvt Ltd', 'Salem Industrial Spares',
    '25 Boxes', 'Machined Iron Forgings', 2800, 2800, 14000,
    14000.00, 11500.00, 'completed', false,
    'pending', 0.00, 0.00, 14000.00,
    '33GUPS2382N1ZF', 'Tharun Logistics'
  )
ON CONFLICT (id) DO NOTHING;

-- [F] Initial Freight Payments
INSERT INTO payments (id, company_gstin, company_name, trip_id, load_id, lr_number, total_freight, payment_type, payment_mode, amount, payer_name, utr_number, payment_date, notes)
VALUES
  ('e0000000-0000-0000-0000-000000000001', '33GUPS2382N1ZF', 'Tharun Logistics', 'c0000000-0000-0000-0000-000000000001', '3301292', '3301292', 18500.00, 'advance', 'online', 5000.00, 'Madura Steel Accounts', 'CMS290184719', current_date, 'Advance LR booking payment'),
  ('e0000000-0000-0000-0000-000000000002', '33GUPS2382N1ZF', 'Tharun Logistics', 'c0000000-0000-0000-0000-000000000002', '3301291', '3301291', 12000.00, 'full_payment', 'online', 12000.00, 'Ashirvad Finance Desk', 'HDFC00012948', current_date - 1, 'Full settlement on delivery')
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- DONE! YOUR THARUN LOGISTICS SUPABASE DATABASE IS NOW FULLY INITIALIZED.
-- ==============================================================================
