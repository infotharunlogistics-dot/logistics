-- =========================================================================
-- SUPABASE SQL: CREATE LOCATIONS & CONSIGNEES TABLES
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- =========================================================================

-- 1. Locations Table
CREATE TABLE IF NOT EXISTS public.locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    state TEXT DEFAULT 'Tamil Nadu',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Consignees Table
CREATE TABLE IF NOT EXISTS public.consignees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    destination TEXT,
    address TEXT,
    gstin TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consignees ENABLE ROW LEVEL SECURITY;

-- 4. Create Public Policies (Full Read & Write Access for App)
DROP POLICY IF EXISTS "Public access to locations" ON public.locations;
CREATE POLICY "Public access to locations" ON public.locations FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access to consignees" ON public.consignees;
CREATE POLICY "Public access to consignees" ON public.consignees FOR ALL USING (true) WITH CHECK (true);

-- 5. Grant Permissions
GRANT ALL ON public.locations TO anon, authenticated, service_role;
GRANT ALL ON public.consignees TO anon, authenticated, service_role;

-- 6. Insert Default Logistics Locations (Bangalore, Nelamangala, Shimoga, Hosur, etc.)
INSERT INTO public.locations (name, state) VALUES
  ('BANGALORE, Jigani', 'Karnataka'),
  ('BANGALORE, Peenya', 'Karnataka'),
  ('BANGALORE, Bommasandra', 'Karnataka'),
  ('NELAMANGALA', 'Karnataka'),
  ('SHIMOGA', 'Karnataka'),
  ('HOSUR, Balaji Nagar', 'Tamil Nadu'),
  ('HOSUR, Sipcot', 'Tamil Nadu'),
  ('SALEM', 'Tamil Nadu'),
  ('DINDIGUL', 'Tamil Nadu'),
  ('CHENNAI', 'Tamil Nadu'),
  ('COIMBATORE', 'Tamil Nadu'),
  ('ATTIBELE', 'Karnataka')
ON CONFLICT (name) DO NOTHING;

-- 7. Insert Default Consignees
INSERT INTO public.consignees (name, destination, address, gstin) VALUES
  ('Pavan Agencies / Local Depot', 'NELAMANGALA', 'Plot 12, Industrial Area, Nelamangala, Bangalore Rural', '29AAACP1234A1Z5'),
  ('IBCC INDUSTRIES (INDIA) PVT. LTD.', 'HOSUR, Balaji Nagar', 'Plot No. 18 & 19, Phase-II, SIPCOT Industrial Complex, Hosur, Tamil Nadu 635126', '33AAFCI5058Q1Z3'),
  ('MADURA STEEL INDUSTRIES PVT LTD', 'DINDIGUL', 'NH-7, Dindigul-Madurai Road, Dindigul, Tamil Nadu 624005', '33AAGCM4323F1ZV'),
  ('Ashirvad Pipes Pvt Ltd', 'BANGALORE, Jigani', '4-B, Attibele Industrial Area, Bangalore - 562107', '29AAACA2841M1ZG')
ON CONFLICT DO NOTHING;
