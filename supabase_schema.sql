-- =====================================================
-- SUPABASE SQL SCHEMA
-- =====================================================
-- Complete database schema for invoice/client management app
-- Tables: profiles, clients, invoices, receipts, notes
-- Includes RLS policies, foreign keys, and timestamps
-- Ready to paste into Supabase SQL Editor
-- =====================================================

-- =====================================================
-- EXTENSIONS
-- =====================================================
-- Enable UUID generation (usually already enabled in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ENUMS
-- =====================================================
-- Client status enum
CREATE TYPE client_status AS ENUM ('current', 'potential', 'ex');

-- Invoice status enum (optional but recommended)
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');

-- Receipt status enum (optional but recommended)
CREATE TYPE receipt_status AS ENUM ('pending', 'processed', 'reconciled');

-- =====================================================
-- TABLES
-- =====================================================

-- -----------------------------------------------------
-- Table: profiles
-- -----------------------------------------------------
-- Stores user profile data (one-to-one with auth.users)
-- Links to Supabase's built-in auth.users table
-- -----------------------------------------------------
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  company_name TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'US',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Comment on profiles table
COMMENT ON TABLE profiles IS 'User profile information, linked 1:1 with auth.users';

-- -----------------------------------------------------
-- Table: clients
-- -----------------------------------------------------
-- Stores clients belonging to a user
-- Each client belongs to exactly one user (profile)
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

-- Comment on clients table
COMMENT ON TABLE clients IS 'Clients belonging to a user. Each client has a status: current, potential, or ex';

-- Create index for faster queries
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_clients_status ON clients(status);

-- -----------------------------------------------------
-- Table: invoices
-- -----------------------------------------------------
-- Invoices belonging to a client
-- Each invoice belongs to exactly one client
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

-- Comment on invoices table
COMMENT ON TABLE invoices IS 'Invoices belonging to clients. Tracks invoice status, amounts, and payment dates';

-- Create indexes
CREATE INDEX idx_invoices_client_id ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);

-- -----------------------------------------------------
-- Table: receipts
-- -----------------------------------------------------
-- Receipts belonging to a client
-- Optionally linked to an invoice (for tracking payments)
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
  payment_method TEXT, -- e.g., 'cash', 'check', 'credit_card', 'bank_transfer'
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reference_number TEXT, -- check number, transaction ID, etc.
  
  -- Additional info
  notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Constraints
  CONSTRAINT receipts_receipt_number_unique UNIQUE(receipt_number),
  CONSTRAINT receipts_amount_positive CHECK (amount > 0)
);

-- Comment on receipts table
COMMENT ON TABLE receipts IS 'Receipts for payments from clients. Can be optionally linked to an invoice';

-- Create indexes
CREATE INDEX idx_receipts_client_id ON receipts(client_id);
CREATE INDEX idx_receipts_invoice_id ON receipts(invoice_id);
CREATE INDEX idx_receipts_payment_date ON receipts(payment_date);

-- -----------------------------------------------------
-- Table: notes
-- -----------------------------------------------------
-- Notes attached to a client
-- Tracks which user wrote the note (for multi-user systems)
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
  tags TEXT[], -- Array of tags for categorization
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Comment on notes table
COMMENT ON TABLE notes IS 'Notes attached to clients. Tracks the user who created each note';

-- Create indexes
CREATE INDEX idx_notes_client_id ON notes(client_id);
CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);

-- =====================================================
-- TRIGGERS FOR AUTO-UPDATING updated_at
-- =====================================================

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to clients
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to invoices
CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to receipts
CREATE TRIGGER update_receipts_updated_at
  BEFORE UPDATE ON receipts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to notes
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

-- Users can view their own profile
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Users can insert their own profile (triggered on signup)
CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- -----------------------------------------------------
-- RLS for clients
-- -----------------------------------------------------
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Users can view their own clients
CREATE POLICY "Users can view their own clients"
  ON clients FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own clients
CREATE POLICY "Users can insert their own clients"
  ON clients FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own clients
CREATE POLICY "Users can update their own clients"
  ON clients FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own clients
CREATE POLICY "Users can delete their own clients"
  ON clients FOR DELETE
  USING (auth.uid() = user_id);

-- -----------------------------------------------------
-- RLS for invoices
-- -----------------------------------------------------
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Users can view invoices for their own clients
CREATE POLICY "Users can view invoices for their own clients"
  ON invoices FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = invoices.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- Users can insert invoices for their own clients
CREATE POLICY "Users can insert invoices for their own clients"
  ON invoices FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = invoices.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- Users can update invoices for their own clients
CREATE POLICY "Users can update invoices for their own clients"
  ON invoices FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = invoices.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- Users can delete invoices for their own clients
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

-- Users can view receipts for their own clients
CREATE POLICY "Users can view receipts for their own clients"
  ON receipts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = receipts.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- Users can insert receipts for their own clients
CREATE POLICY "Users can insert receipts for their own clients"
  ON receipts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = receipts.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- Users can update receipts for their own clients
CREATE POLICY "Users can update receipts for their own clients"
  ON receipts FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = receipts.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- Users can delete receipts for their own clients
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

-- Users can view notes for their own clients
CREATE POLICY "Users can view notes for their own clients"
  ON notes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = notes.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- Users can insert notes for their own clients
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

-- Users can update their own notes
CREATE POLICY "Users can update their own notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own notes
CREATE POLICY "Users can delete their own notes"
  ON notes FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- HELPER FUNCTION FOR PROFILE CREATION
-- =====================================================
-- This function automatically creates a profile when a new user signs up
-- To use: Set up a Database Webhook or Edge Function that triggers on auth.users insert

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
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- USEFUL VIEWS (OPTIONAL BUT RECOMMENDED)
-- =====================================================

-- View: client_summary
-- Provides a quick overview of each client with aggregated stats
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

COMMENT ON VIEW client_summary IS 'Summary view of clients with aggregated invoice, receipt, and note counts';

-- =====================================================
-- INDEXES FOR PERFORMANCE (ADDITIONAL)
-- =====================================================

-- Composite indexes for common query patterns
CREATE INDEX idx_invoices_client_status ON invoices(client_id, status);
CREATE INDEX idx_receipts_client_invoice ON receipts(client_id, invoice_id);

-- =====================================================
-- SAMPLE QUERIES (FOR REFERENCE - DO NOT RUN)
-- =====================================================

/*
-- Get all clients for current user with invoice totals
SELECT 
  c.*,
  COALESCE(SUM(i.total), 0) AS total_invoiced
FROM clients c
LEFT JOIN invoices i ON c.id = i.client_id
WHERE c.user_id = auth.uid()
GROUP BY c.id;

-- Get all invoices with client info
SELECT 
  i.*,
  c.name AS client_name,
  c.email AS client_email
FROM invoices i
JOIN clients c ON i.client_id = c.id
WHERE c.user_id = auth.uid()
ORDER BY i.created_at DESC;

-- Get all notes for a specific client with author info
SELECT 
  n.*,
  p.full_name AS author_name
FROM notes n
JOIN profiles p ON n.user_id = p.id
WHERE n.client_id = 'CLIENT_UUID_HERE'
ORDER BY n.created_at DESC;

-- Get outstanding invoices (not fully paid)
SELECT 
  i.*,
  c.name AS client_name,
  (i.total - i.amount_paid) AS amount_due
FROM invoices i
JOIN clients c ON i.client_id = c.id
WHERE c.user_id = auth.uid()
  AND i.total > i.amount_paid
  AND i.status != 'cancelled'
ORDER BY i.due_date ASC;
*/

-- =====================================================
-- SETUP COMPLETE
-- =====================================================
-- Your schema is now ready to use!
-- 
-- Next steps:
-- 1. Update your AuthContext to handle the profiles table
-- 2. Update your DataContext to use these tables
-- 3. Test RLS policies by creating test data
-- 4. Consider adding additional tables like:
--    - tags (for organizing clients/invoices)
--    - activity_logs (for tracking user actions)
--    - invoice_items (for line items in invoices)
--    - documents (for storing file references)
-- =====================================================
