# TailorAI Database Setup

## Supabase Configuration

### 1. Create Supabase Project
1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Note down your project URL and anon key

### 2. Environment Variables
Create a `.env.local` file in the root directory with:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=sk-your_openai_api_key
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

### 3. Run Database Schema
1. Open your Supabase dashboard
2. Go to SQL Editor
3. Copy and paste the contents of `database/schema.sql`
4. Run the script to create all tables, indexes, and functions

### 4. Verify Setup
After running the schema, you should have:
- 4 tables: `users`, `profiles`, `jobs`, `applications`
- Performance indexes on frequently queried columns
- Row Level Security (RLS) policies
- Helper functions for job matching
- Automatic profile creation trigger

## Database Features

### Tables
- **users**: Authentication and user management
- **profiles**: User job preferences and resume data
- **jobs**: Job listings from scraping sources
- **applications**: Application tracking and status

### Functions
- `calculate_match_score()`: Calculates job compatibility score
- `get_job_recommendations()`: Returns personalized job recommendations
- `create_profile_for_user()`: Auto-creates profile for new users

### Security
- Row Level Security enabled on all tables
- Users can only access their own data
- Jobs are publicly readable for discovery
- Secure function execution for recommendations

## Sample Data (Optional)

To test the application, you can insert some sample job data:

```sql
INSERT INTO jobs (title, company, location, description, requirements, salary_min, salary_max, source_url, posted_date) VALUES
('Senior Frontend Developer', 'TechCorp', 'San Francisco, CA', 'Build amazing user interfaces', 'React, TypeScript, 5+ years experience', 120000, 180000, 'https://example.com/job1', '2024-01-15'),
('Full Stack Engineer', 'StartupXYZ', 'Remote', 'Join our growing team', 'JavaScript, Node.js, React, 3+ years', 90000, 140000, 'https://example.com/job2', '2024-01-14'),
('Product Manager', 'BigTech Inc', 'New York, NY', 'Lead product strategy', 'Product management, analytics, leadership', 130000, 200000, 'https://example.com/job3', '2024-01-13');
```

## Performance Considerations

- Indexes are optimized for job search and filtering
- Job recommendations are limited to 50 results for performance
- Match score calculation is cached at the database level
- RLS policies ensure data security without performance impact 