-- =====================================================
-- ONBOARDING MIGRATION SCRIPT
-- =====================================================
-- Adds onboarding fields to profiles table
-- Run this in Supabase SQL Editor after initial schema
-- =====================================================

-- Add new columns to profiles table
ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS employee_count TEXT,
  ADD COLUMN IF NOT EXISTS annual_revenue TEXT,
  ADD COLUMN IF NOT EXISTS referral_source TEXT,
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;

-- Add comments for documentation
COMMENT ON COLUMN profiles.employee_count IS 'Company size range: 1-10, 11-50, 51-200, 201-500, 500+';
COMMENT ON COLUMN profiles.annual_revenue IS 'Revenue range: $0-50k, $50k-100k, $100k-500k, $500k-1M, $1M+';
COMMENT ON COLUMN profiles.referral_source IS 'How user heard about us: Google, Social Media, Friend/Colleague, Advertisement, Other';
COMMENT ON COLUMN profiles.onboarding_completed IS 'Flag indicating if user has completed onboarding';

-- Update existing profiles to have onboarding completed (optional)
-- Uncomment the line below if you want existing users to skip onboarding
-- UPDATE profiles SET onboarding_completed = TRUE WHERE onboarding_completed IS NULL;

-- =====================================================
-- MIGRATION COMPLETE
-- =====================================================
-- New users will have onboarding_completed = FALSE by default
-- They will be redirected to onboarding page after signup
-- =====================================================
