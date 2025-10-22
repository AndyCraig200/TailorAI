-- Fix for get_job_recommendations function
-- This script drops the existing function and recreates it with the correct return type

-- Drop the existing function first
DROP FUNCTION IF EXISTS get_job_recommendations(uuid);

-- Recreate the function with correct return type (id instead of job_id)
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