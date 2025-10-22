-- Simplified RLS Fix for TailorAI with NextAuth.js
-- This disables RLS on users table for development/custom auth

-- Option 1: Disable RLS on users table (recommended for development)
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Option 2: Keep RLS but allow all operations (if you want to keep RLS structure)
-- DROP POLICY IF EXISTS "Users can view own user data" ON users;
-- DROP POLICY IF EXISTS "Users can update own user data" ON users;
-- CREATE POLICY "Allow all user operations" ON users FOR ALL USING (true);

-- Keep profiles table RLS but allow creation during registration
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (true);

-- Keep other policies as they are working
-- Jobs table should remain publicly readable
-- Applications table RLS should work with session.user.id

-- Alternative production approach: Use Supabase service role
-- For production, you'd want to use service role key for admin operations
-- and implement proper user-based RLS policies 