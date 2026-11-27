-- ==============================================================================
-- THARUN LOGISTICS - FIX SUPABASE PERMISSIONS & ENABLE LIVE DATA ACCESS
-- ==============================================================================
-- Run this script in your Supabase Project:
-- 1. Go to: https://supabase.com/dashboard/project/nnzsdtgaymvzijzfbgvb
-- 2. Click "SQL Editor" on the left sidebar
-- 3. Click "New Query", paste this entire script, and click "Run" (Ctrl+Enter)
-- ==============================================================================

-- STEP 1: GRANT SCHEMA USAGE
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO postgres, anon, authenticated, service_role;

-- STEP 2: GRANT FULL PERMISSIONS ON ALL CURRENT TABLES & SEQUENCES
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- STEP 3: ENSURE ALL FUTURE CREATED TABLES AUTOMATICALLY GRANT PERMISSIONS
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;

-- STEP 4: ENSURE ALL REQUIRED COLUMNS EXIST ON TRIPS & VEHICLES
ALTER TABLE IF EXISTS public.trips 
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

ALTER TABLE IF EXISTS public.vehicles 
  ADD COLUMN IF NOT EXISTS truck_number text,
  ADD COLUMN IF NOT EXISTS truck_type text,
  ADD COLUMN IF NOT EXISTS driver_name text,
  ADD COLUMN IF NOT EXISTS driver_phone text;

-- STEP 5: ENABLE ROW LEVEL SECURITY & UNIVERSAL ACCESS POLICIES
DO $$
DECLARE
  t text;
  tables text[] := ARRAY['company_settings', 'app_users', 'clients', 'vehicles', 'trips', 'invoices', 'payments', 'user_logs'];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = t) THEN
      -- Enable RLS
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
      
      -- Drop old conflicting policies
      EXECUTE format('DROP POLICY IF EXISTS "Allow anon all" ON public.%I;', t);
      EXECUTE format('DROP POLICY IF EXISTS "Enable all access on %I" ON public.%I;', t, t);
      EXECUTE format('DROP POLICY IF EXISTS "Allow all for anon" ON public.%I;', t);
      
      -- Create universal policy granting full access to anon, authenticated, and service_role
      EXECUTE format('CREATE POLICY "Allow anon all" ON public.%I FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);', t);
      
      -- Ensure direct table grant
      EXECUTE format('GRANT ALL ON public.%I TO anon, authenticated, service_role;', t);
    END IF;
  END LOOP;
END $$;

-- STEP 6: CONFIGURE STORAGE BUCKET FOR LR & POD UPLOADS
INSERT INTO storage.buckets (id, name, public) 
VALUES ('lr-uploads', 'lr-uploads', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public Access lr-uploads" ON storage.objects;
CREATE POLICY "Public Access lr-uploads" ON storage.objects 
  FOR ALL TO anon, authenticated, service_role
  USING (bucket_id = 'lr-uploads') WITH CHECK (bucket_id = 'lr-uploads');

-- STEP 7: SEED DEFAULT ADMIN AND COMPANY SETTINGS IF EMPTY
INSERT INTO public.company_settings (id, company_name, short_name, address, email, phone, gstin, sac_code, branch_state, pan, default_gst_percent, invoice_prefix, tagline)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Tharun Logistics', 'Tharun Logistics', 'Head Office: S NO.486/1A2, BALAJI NAGAR, Hosur, Tamil Nadu - 635126', 'info@tharunlogistics.co.in', '9003468631', '33GUPS2382N1ZF', '9965', 'TAMIL NADU', 'BIQPR2965E', 5.00, 'TL-26-27/', 'TRUST • TRANSPORT • TOGETHER'),
  ('00000000-0000-0000-0000-000000000002', 'Tharun Express Logistics', 'Tharun Express Logistics', 'Head Office: S NO.486/1A2, BALAJI NAGAR, Hosur, Tamil Nadu - 635126', 'express@tharunlogistics.co.in', '9003468631', '33GWYPP4027A1ZD', '9965', 'TAMIL NADU', 'BIQPR2965E', 5.00, 'TEL-26-27/', 'SPEED • SAFETY • SERVICE')
ON CONFLICT (gstin) DO UPDATE SET 
  company_name = EXCLUDED.company_name,
  short_name = EXCLUDED.short_name,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone;

INSERT INTO public.app_users (id, username, email, password_hash, full_name, role, operating_gstin, is_active, assigned_modules)
VALUES 
  ('00000000-0000-0000-0000-000000000010', 'admin', 'admin@tharunlogistics.com', crypt('Admin@123', gen_salt('bf')), 'Tharun Logistics Admin', 'admin', 'ALL', true, ARRAY['new-trip', 'direct-invoice', 'status-board', 'invoices', 'clients', 'vehicles', 'reports', 'payments', 'settings', 'users'])
ON CONFLICT (email) DO NOTHING;

-- Verification Check:
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
