-- =====================================================
-- COMPLETE SUPABASE SCHEMA - SCOPE APP
-- =====================================================
-- Complete database schema for invoice/client management app
-- Run this entire script in Supabase SQL Editor
-- =====================================================

-- =====================================================
-- CLEANUP (Optional - only if you need to start fresh)
-- =====================================================
-- Uncomment below if you want to drop existing tables and start fresh
/*
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP VIEW IF EXISTS client_summary;
DROP TABLE IF EXISTS notes CASCADE;
DROP TABLE IF EXISTS receipts CASCADE;
DROP TABLE IF EXISTS invoices CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TYPE IF EXISTS receipt_status CASCADE;
DROP TYPE IF EXISTS invoice_status CASCADE;
DROP TYPE IF EXISTS client_status CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
*/

-- =====================================================
-- EXTENSIONS
-- =====================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ENUMS
-- =====================================================
CREATE TYPE client_status AS ENUM ('current', 'potential', 'ex');
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');
CREATE TYPE receipt_status AS ENUM ('pending', 'processed', 'reconciled');

-- =====================================================
-- TABLES
-- =====================================================

-- -----------------------------------------------------
-- Table: profiles (WITH ONBOARDING FIELDS)
-- -----------------------------------------------------
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  
  -- Basic profile info
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  
  -- Company info
  company_name TEXT,
  
  -- Address
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'US',
  
  -- Onboarding fields
  employee_count TEXT,
  annual_revenue TEXT,
  referral_source TEXT,
  onboarding_completed BOOLEAN DEFAULT FALSE NOT NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

COMMENT ON TABLE profiles IS 'User profile information, linked 1:1 with auth.users';
COMMENT ON COLUMN profiles.employee_count IS 'Company size: 1-10, 11-50, 51-200, 201-500, 500+';
COMMENT ON COLUMN profiles.annual_revenue IS 'Revenue: $0-50k, $50k-100k, $100k-500k, $500k-1M, $1M+';
COMMENT ON COLUMN profiles.referral_source IS 'Referral: Google, Social Media, Friend/Colleague, Advertisement, Other';

-- -----------------------------------------------------
-- Table: clients
-- -----------------------------------------------------
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Client basic info
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company_name TEXT,
  
  -- Client address
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT,
  
  -- Client status
  status client_status DEFAULT 'potential' NOT NULL,
  
  -- Additional fields
  notes TEXT,
  website TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Constraints
  CONSTRAINT clients_user_id_name_unique UNIQUE(user_id, name)
);

COMMENT ON TABLE clients IS 'Clients belonging to a user';

CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_clients_status ON clients(status);

-- -----------------------------------------------------
-- Table: invoices
-- -----------------------------------------------------
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  
  -- Invoice details
  invoice_number TEXT NOT NULL,
  status invoice_status DEFAULT 'draft' NOT NULL,
  
  -- Amounts
  subtotal DECIMAL(10, 2) DEFAULT 0 NOT NULL,
  tax DECIMAL(10, 2) DEFAULT 0 NOT NULL,
  discount DECIMAL(10, 2) DEFAULT 0 NOT NULL,
  total DECIMAL(10, 2) DEFAULT 0 NOT NULL,
  amount_paid DECIMAL(10, 2) DEFAULT 0 NOT NULL,
  
  -- Dates
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  paid_date DATE,
  
  -- Additional info
  notes TEXT,
  terms TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Constraints
  CONSTRAINT invoices_invoice_number_unique UNIQUE(invoice_number)
);

COMMENT ON TABLE invoices IS 'Invoices belonging to clients';

CREATE INDEX idx_invoices_client_id ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);
CREATE INDEX idx_invoices_client_status ON invoices(client_id, status);

-- -----------------------------------------------------
-- Table: receipts
-- -----------------------------------------------------
CREATE TABLE receipts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES invoices(id) ON DELETE SET NULL,
  
  -- Receipt details
  receipt_number TEXT NOT NULL,
  status receipt_status DEFAULT 'pending' NOT NULL,
  
  -- Amount
  amount DECIMAL(10, 2) NOT NULL,
  
  -- Payment info
  payment_method TEXT,
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reference_number TEXT,
  
  -- Additional info
  notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Constraints
  CONSTRAINT receipts_receipt_number_unique UNIQUE(receipt_number),
  CONSTRAINT receipts_amount_positive CHECK (amount > 0)
);

COMMENT ON TABLE receipts IS 'Receipts for payments from clients';

CREATE INDEX idx_receipts_client_id ON receipts(client_id);
CREATE INDEX idx_receipts_invoice_id ON receipts(invoice_id);
CREATE INDEX idx_receipts_payment_date ON receipts(payment_date);
CREATE INDEX idx_receipts_client_invoice ON receipts(client_id, invoice_id);

-- -----------------------------------------------------
-- Table: notes
-- -----------------------------------------------------
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Note content
  title TEXT,
  content TEXT NOT NULL,
  
  -- Note metadata
  is_pinned BOOLEAN DEFAULT FALSE,
  tags TEXT[],
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

COMMENT ON TABLE notes IS 'Notes attached to clients';

CREATE INDEX idx_notes_client_id ON notes(client_id);
CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);

-- =====================================================
-- TRIGGERS FOR AUTO-UPDATING updated_at
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_receipts_updated_at
  BEFORE UPDATE ON receipts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- -----------------------------------------------------
-- RLS for profiles
-- -----------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- -----------------------------------------------------
-- RLS for clients
-- -----------------------------------------------------
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own clients"
  ON clients FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own clients"
  ON clients FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own clients"
  ON clients FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own clients"
  ON clients FOR DELETE
  USING (auth.uid() = user_id);

-- -----------------------------------------------------
-- RLS for invoices
-- -----------------------------------------------------
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view invoices for their own clients"
  ON invoices FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = invoices.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert invoices for their own clients"
  ON invoices FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = invoices.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update invoices for their own clients"
  ON invoices FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = invoices.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete invoices for their own clients"
  ON invoices FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = invoices.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------
-- RLS for receipts
-- -----------------------------------------------------
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view receipts for their own clients"
  ON receipts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = receipts.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert receipts for their own clients"
  ON receipts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = receipts.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update receipts for their own clients"
  ON receipts FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = receipts.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete receipts for their own clients"
  ON receipts FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = receipts.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------
-- RLS for notes
-- -----------------------------------------------------
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view notes for their own clients"
  ON notes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = notes.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert notes for their own clients"
  ON notes FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = notes.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notes"
  ON notes FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- AUTO-CREATE PROFILE ON USER SIGNUP
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the user creation
    RAISE WARNING 'Error creating profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- USEFUL VIEWS
-- =====================================================

CREATE OR REPLACE VIEW client_summary AS
SELECT 
  c.id,
  c.user_id,
  c.name,
  c.email,
  c.status,
  c.created_at,
  COUNT(DISTINCT i.id) AS total_invoices,
  COALESCE(SUM(i.total), 0) AS total_invoiced,
  COALESCE(SUM(i.amount_paid), 0) AS total_paid,
  COALESCE(SUM(i.total - i.amount_paid), 0) AS total_outstanding,
  COUNT(DISTINCT r.id) AS total_receipts,
  COUNT(DISTINCT n.id) AS total_notes
FROM clients c
LEFT JOIN invoices i ON c.id = i.client_id
LEFT JOIN receipts r ON c.id = r.client_id
LEFT JOIN notes n ON c.id = n.client_id
GROUP BY c.id, c.user_id, c.name, c.email, c.status, c.created_at;

COMMENT ON VIEW client_summary IS 'Summary view of clients with aggregated stats';

-- =====================================================
-- SETUP COMPLETE!
-- =====================================================
-- Your database is now ready to use.
-- 
-- Next steps:
-- 1. Test by signing up a new user
-- 2. Check that profile is auto-created
-- 3. Complete onboarding
-- 4. Start creating clients and invoices!
-- =====================================================
