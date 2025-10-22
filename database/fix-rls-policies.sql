-- Fix RLS Policies for TailorAI
-- This script adds missing INSERT policy for users table and adjusts other policies

-- Add INSERT policy for users table to allow registration
CREATE POLICY "Allow user registration" ON users
    FOR INSERT WITH CHECK (true);

-- Alternative approach: Allow inserts for anonymous users during registration
-- CREATE POLICY "Users can register" ON users
--     FOR INSERT WITH CHECK (auth.uid() IS NULL OR auth.uid() = id);

-- Ensure jobs table allows public read access (already exists but ensuring it's correct)
DROP POLICY IF EXISTS "Jobs are publicly readable" ON jobs;
CREATE POLICY "Jobs are publicly readable" ON jobs
    FOR SELECT USING (true);

-- Allow anonymous users to read jobs for the landing page
-- (This might be needed depending on Supabase configuration)

-- Update profiles policies to handle the trigger-created profile
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Ensure profiles can be created by the trigger
CREATE POLICY "System can create profiles" ON profiles
    FOR INSERT WITH CHECK (true);

-- But limit this to only system operations by dropping and recreating with proper logic
DROP POLICY IF EXISTS "System can create profiles" ON profiles;

-- The trigger should work with the existing policy since it runs with elevated privileges

-- Alternative: Temporarily disable RLS for testing (NOT for production)
-- ALTER TABLE users DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Re-enable if you disabled (for testing only)
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE profiles ENABLE ROW LEVEL SECURITY; 