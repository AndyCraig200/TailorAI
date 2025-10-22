-- Complete RLS Fix for TailorAI with NextAuth.js
-- This addresses RLS issues across all tables

-- USERS TABLE: Disable RLS since we're using NextAuth.js
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- PROFILES TABLE: Disable RLS for development (re-enable with proper policies later)
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- APPLICATIONS TABLE: Disable RLS for development
-- In production, you'd want to implement server-side validation instead
ALTER TABLE applications DISABLE ROW LEVEL SECURITY;

-- JOBS TABLE: Keep publicly readable (this is working)
-- No changes needed

-- ALTERNATIVE: Keep RLS enabled but with permissive policies
-- Uncomment these if you prefer to keep RLS structure:

-- Users table with permissive policy
-- DROP POLICY IF EXISTS "Users can view own user data" ON users;
-- DROP POLICY IF EXISTS "Users can update own user data" ON users;
-- CREATE POLICY "Allow all user operations" ON users FOR ALL USING (true);

-- Profiles table with permissive policy  
-- DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
-- DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
-- DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
-- CREATE POLICY "Allow all profile operations" ON profiles FOR ALL USING (true);

-- Applications table with permissive policy
-- DROP POLICY IF EXISTS "Users can view own applications" ON applications;
-- DROP POLICY IF EXISTS "Users can insert own applications" ON applications;
-- DROP POLICY IF EXISTS "Users can update own applications" ON applications;
-- CREATE POLICY "Allow all application operations" ON applications FOR ALL USING (true);

-- PRODUCTION NOTES:
-- For production deployment, consider:
-- 1. Using Supabase service role key for backend operations
-- 2. Implementing server-side authorization in API routes
-- 3. Switching to Supabase Auth instead of NextAuth.js
-- 4. Re-enabling RLS with proper user ID mapping 