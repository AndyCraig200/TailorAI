# RLS (Row Level Security) Fix for TailorAI

## Problem
You're encountering the error: **"new row violates row-level security policy for table 'users'"**

## Root Cause
TailorAI uses **NextAuth.js** for authentication but stores data in **Supabase** with Row Level Security (RLS) enabled. The RLS policies reference `auth.uid()` which is Supabase's built-in authentication user ID, but since we're using NextAuth.js, this value is always `null`.

## Quick Fix (Development)

Run this SQL in your Supabase SQL Editor:

```sql
-- Disable RLS on user-related tables for development
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE applications DISABLE ROW LEVEL SECURITY;
```

Or run the complete fix script:
```bash
# In Supabase SQL Editor, copy and paste the contents of:
database/fix-rls-complete.sql
```

## Alternative Solutions

### Option 1: Use Supabase Service Role
Update your Supabase configuration to use the service role key for backend operations:

```javascript
// Create a separate Supabase client with service role key
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Add this to your .env.local
)
```

### Option 2: Switch to Supabase Auth
Replace NextAuth.js with Supabase's built-in authentication system.

### Option 3: Custom RLS Policies
Implement RLS policies that work with NextAuth.js session data (more complex).

## What Each File Does

- `fix-rls-simple.sql` - Basic fix, disables RLS on users table only
- `fix-rls-complete.sql` - Complete fix, addresses all affected tables
- `schema.sql` - Original schema with problematic RLS policies

## Production Considerations

For production deployment:

1. **Security**: Re-enable RLS with proper policies
2. **Authorization**: Implement server-side validation in API routes
3. **Authentication**: Consider using Supabase Auth for better integration
4. **Service Role**: Use service role key for admin operations

## Environment Variables Needed

Add to your `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key  # Optional for admin ops
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3002
OPENAI_API_KEY=your_openai_key
```

## Testing the Fix

After applying the fix:
1. Try registering a new user account
2. Check if you can access the dashboard
3. Test job discovery and application features

The RLS error should be resolved and user registration should work normally. 