-- =====================================================
-- Add Default Hourly Rate to Clients Table
-- =====================================================
-- Run this in Supabase SQL Editor
-- =====================================================

ALTER TABLE clients 
ADD COLUMN IF NOT EXISTS default_hourly_rate DECIMAL(10, 2);

COMMENT ON COLUMN clients.default_hourly_rate IS 'Default hourly rate for this client, used when generating invoices';

-- =====================================================
-- MIGRATION COMPLETE
-- =====================================================
-- Now clients can have a default hourly rate
-- This will be used when creating invoices
-- =====================================================
