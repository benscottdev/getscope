# SCOPE App - Setup Guide

## What We Fixed

### Problem
- White screen on reload
- Profile query hanging indefinitely
- Multiple concurrent auth state changes causing race conditions

### Solution
1. **Increased timeout**: From 5s to 10s to handle Supabase cold starts
2. **Prevented duplicate fetches**: Auth state listener now skips all events during initial auth
3. **Added `profileLoaded` flag**: Tracks when profile fetch completes (success or failure)
4. **Better error handling**: App continues even if profile fetch fails

---

## Setup Instructions

### Step 1: Run the Database Schema

1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Select your project
3. Click on **SQL Editor** in the left sidebar
4. Click **New Query**
5. Open the file `COMPLETE_SUPABASE_SCHEMA.sql` from your project
6. Copy the entire contents
7. Paste into the Supabase SQL Editor
8. Click **Run** (or press Cmd/Ctrl + Enter)

**Important:** This will create all tables, triggers, RLS policies, and the auto-profile-creation trigger.

### Step 2: Verify the Schema

After running the schema, verify it was created correctly:

1. In Supabase dashboard, go to **Table Editor**
2. You should see these tables:
   - `profiles` (with onboarding fields)
   - `clients`
   - `invoices`
   - `receipts`
   - `notes`

3. Click on `profiles` table and check columns:
   - `id`
   - `email`
   - `full_name`
   - `phone`
   - `company_name`
   - `address`, `city`, `state`, `zip_code`, `country`
   - `employee_count` ⭐
   - `annual_revenue` ⭐
   - `referral_source` ⭐
   - `onboarding_completed` ⭐
   - `created_at`, `updated_at`

### Step 3: Test Your App

1. **Reload your app** - You should now see a brief "Loading..." message, then either:
   - Login page (if not logged in)
   - Onboarding page (if logged in but profile not completed)
   - Dashboard (if logged in and onboarding completed)

2. **Sign up a new user** to test:
   - Profile should auto-create
   - You should be redirected to onboarding
   - Fill out the onboarding form
   - Complete setup → redirected to dashboard

3. **Test reload**:
   - After logging in and completing onboarding
   - Refresh the page (F5 or Cmd+R)
   - Should load smoothly without white screen

---

## What Each File Does

### Database
- `COMPLETE_SUPABASE_SCHEMA.sql` - Complete database schema (run this)
- `supabase_schema.sql` - Old schema (can be deleted)
- `supabase_onboarding_migration.sql` - Old migration (can be deleted)

### Context
- `AuthContext.jsx` - Manages authentication and profile state
- `DataContext.jsx` - Will manage clients, invoices, receipts, notes

### Routes
- `ProtectedRoute.jsx` - Guards routes that require completed onboarding
- `OnboardingRoute.jsx` - Guards the onboarding page
- `App.jsx` - Main app routing

---

## Troubleshooting

### Still seeing white screen?
1. Open browser console (F12)
2. Check for errors
3. If you see "Profile fetch timeout", your Supabase might be slow:
   - First load after inactivity is slower (cold start)
   - Try reloading again - should be faster
   - Consider upgrading Supabase plan for better performance

### Profile not loading?
1. Check Supabase SQL Editor
2. Run: `SELECT * FROM profiles WHERE id = auth.uid();`
3. If empty, the trigger isn't working:
   ```sql
   -- Manually create profile
   INSERT INTO profiles (id, email)
   VALUES (auth.uid(), 'your-email@example.com');
   ```

### Onboarding not saving?
1. Check browser console for errors
2. Verify RLS policies are enabled
3. Check you're logged in: `SELECT auth.uid();` should return your user ID

### Tables don't exist?
1. Make sure you ran the complete schema
2. Check for errors in SQL Editor
3. If tables partially created, run the cleanup section first:
   - Uncomment the DROP statements at the top
   - Run the entire script again

---

## Next Steps

After setup is complete:

1. **Style the loading screens** - Currently using basic inline styles
2. **Build out DataContext** - Add functions to fetch/manage clients, invoices, etc.
3. **Create dashboard components** - Show stats, recent activity, etc.
4. **Add form components** - Client forms, invoice forms, etc.
5. **Add authentication pages** - Signup, forgot password, etc.

---

## Database Structure

```
auth.users (Supabase Auth)
    └── profiles (1:1) ← Your user profile data
        └── clients (1:many) ← Your clients
            ├── invoices (1:many) ← Invoices for each client
            ├── receipts (1:many) ← Receipts/payments
            └── notes (1:many) ← Notes about client
```

### Key Relationships
- Each **user** has one **profile**
- Each **profile** can have many **clients**
- Each **client** can have many **invoices**, **receipts**, and **notes**
- **Receipts** can optionally link to an **invoice** (for payment tracking)

---

## Row Level Security (RLS)

All tables have RLS enabled. Users can only:
- View, edit, delete their own profile
- View, create, edit, delete their own clients
- View, create, edit, delete invoices/receipts/notes for their own clients

This ensures data isolation in a multi-tenant setup.

---

## Support

If you run into issues:
1. Check browser console for errors
2. Check Supabase logs (Dashboard → Logs)
3. Verify your `.env` file has correct Supabase credentials
4. Make sure Supabase project is active (not paused)

Good luck! 🚀
