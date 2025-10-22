-- TailorAI Database Schema
-- Based on Product Requirement Prompt (PRP)
-- Compatible with Supabase PostgreSQL

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table with authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- User profiles with job preferences
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200),
    title VARCHAR(200),
    skills TEXT[],
    location VARCHAR(200),
    target_salary INTEGER,
    resume_text TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Job listings from scraping
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(300) NOT NULL,
    company VARCHAR(200),
    location VARCHAR(200),
    description TEXT,
    requirements TEXT,
    salary_min INTEGER,
    salary_max INTEGER,
    source_url VARCHAR(500),
    posted_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Application tracking
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    job_id UUID REFERENCES jobs(id),
    status VARCHAR(50) DEFAULT 'saved',
    tailored_resume TEXT,
    cover_letter TEXT,
    notes TEXT,
    applied_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Performance indexes as specified in PRP
CREATE INDEX idx_jobs_title ON jobs(title);
CREATE INDEX idx_jobs_location ON jobs(location);
CREATE INDEX idx_jobs_company ON jobs(company);
CREATE INDEX idx_jobs_is_active ON jobs(is_active);
CREATE INDEX idx_jobs_posted_date ON jobs(posted_date);

CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_job_id ON applications(job_id);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);

-- Row Level Security (RLS) policies for Supabase
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users can view own user data" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own user data" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Applications policies
CREATE POLICY "Users can view own applications" ON applications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own applications" ON applications
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own applications" ON applications
    FOR UPDATE USING (auth.uid() = user_id);

-- Jobs are publicly readable (for job discovery)
CREATE POLICY "Jobs are publicly readable" ON jobs
    FOR SELECT USING (true);

-- Functions for common operations

-- Function to calculate job match score
CREATE OR REPLACE FUNCTION calculate_match_score(
    user_skills TEXT[],
    user_location VARCHAR(200),
    user_salary_target INTEGER,
    job_requirements TEXT,
    job_location VARCHAR(200),
    job_salary_min INTEGER,
    job_salary_max INTEGER
) RETURNS INTEGER AS $$
DECLARE
    skills_score INTEGER := 0;
    location_score INTEGER := 0;
    salary_score INTEGER := 0;
    final_score INTEGER := 0;
BEGIN
    -- Skills matching (50% weight)
    -- Simple keyword matching - can be enhanced with more sophisticated logic
    IF user_skills IS NOT NULL AND job_requirements IS NOT NULL THEN
        -- Count matching skills (simplified)
        skills_score := LEAST(50, array_length(user_skills, 1) * 10);
    END IF;
    
    -- Location compatibility (25% weight)
    IF user_location IS NOT NULL AND job_location IS NOT NULL THEN
        IF LOWER(user_location) = LOWER(job_location) THEN
            location_score := 25;
        ELSIF job_location ILIKE '%remote%' THEN
            location_score := 25;
        ELSE
            location_score := 10; -- Partial match
        END IF;
    END IF;
    
    -- Salary alignment (25% weight)
    IF user_salary_target IS NOT NULL AND job_salary_min IS NOT NULL THEN
        IF user_salary_target >= job_salary_min AND user_salary_target <= COALESCE(job_salary_max, job_salary_min * 2) THEN
            salary_score := 25;
        ELSIF user_salary_target <= job_salary_min * 1.2 THEN
            salary_score := 15; -- Close enough
        ELSE
            salary_score := 5; -- Not aligned
        END IF;
    END IF;
    
    final_score := skills_score + location_score + salary_score;
    RETURN LEAST(100, final_score);
END;
$$ LANGUAGE plpgsql;

-- Function to get job recommendations for a user
CREATE OR REPLACE FUNCTION get_job_recommendations(user_uuid UUID)
RETURNS TABLE (
    id UUID,
    title VARCHAR(300),
    company VARCHAR(200),
    location VARCHAR(200),
    description TEXT,
    requirements TEXT,
    salary_min INTEGER,
    salary_max INTEGER,
    source_url VARCHAR(500),
    posted_date DATE,
    is_active BOOLEAN,
    created_at TIMESTAMP,
    match_score INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        j.id,
        j.title,
        j.company,
        j.location,
        j.description,
        j.requirements,
        j.salary_min,
        j.salary_max,
        j.source_url,
        j.posted_date,
        j.is_active,
        j.created_at,
        calculate_match_score(
            p.skills,
            p.location,
            p.target_salary,
            j.requirements,
            j.location,
            j.salary_min,
            j.salary_max
        ) as match_score
    FROM jobs j
    CROSS JOIN profiles p
    WHERE p.user_id = user_uuid
    AND j.is_active = true
    AND NOT EXISTS (
        SELECT 1 FROM applications a 
        WHERE a.user_id = user_uuid 
        AND a.job_id = j.id
    )
    ORDER BY match_score DESC, j.posted_date DESC
    LIMIT 50;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create profile when user is created
CREATE OR REPLACE FUNCTION create_profile_for_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (user_id, name)
    VALUES (NEW.id, COALESCE(NEW.email, 'New User'));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_profile
    AFTER INSERT ON users
    FOR EACH ROW
    EXECUTE FUNCTION create_profile_for_user();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated; 