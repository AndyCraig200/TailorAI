-- TailorAI Sample Job Data
-- Run this script to populate the jobs table with sample data for testing

INSERT INTO jobs (title, company, location, description, requirements, salary_min, salary_max, source_url, posted_date, is_active) VALUES

-- Frontend/React Jobs
('Senior Frontend Developer', 'TechCorp Inc.', 'San Francisco, CA (Remote)', 
'We are looking for a Senior Frontend Developer to join our growing team. You will be responsible for building user-facing features using React and modern JavaScript technologies.',
'React, TypeScript, Next.js, Tailwind CSS, REST APIs, Git, 5+ years experience',
120000, 180000, 'https://example.com/jobs/1', '2024-01-15', true),

('React Developer', 'StartupXYZ', 'New York, NY', 
'Join our fast-paced startup as a React Developer. Build innovative web applications that serve millions of users.',
'React, JavaScript, HTML, CSS, Redux, Node.js, 3+ years experience',
90000, 130000, 'https://example.com/jobs/2', '2024-01-14', true),

('Frontend Engineer', 'BigTech Co.', 'Remote', 
'Remote Frontend Engineer position working on cutting-edge web applications. Great benefits and work-life balance.',
'React, Vue.js, JavaScript, TypeScript, CSS, Testing, 4+ years experience',
100000, 150000, 'https://example.com/jobs/3', '2024-01-13', true),

-- Full Stack Jobs
('Full Stack Engineer', 'InnovateCorp', 'Austin, TX (Hybrid)', 
'Full stack engineer role working on both frontend and backend systems. Modern tech stack and collaborative environment.',
'React, Node.js, PostgreSQL, TypeScript, AWS, Docker, 4+ years experience',
110000, 160000, 'https://example.com/jobs/4', '2024-01-12', true),

('Senior Full Stack Developer', 'CloudFirst Inc.', 'Seattle, WA', 
'Senior role building scalable web applications. Lead technical decisions and mentor junior developers.',
'React, Python, Django, PostgreSQL, Redis, Kubernetes, 6+ years experience',
140000, 200000, 'https://example.com/jobs/5', '2024-01-11', true),

-- Backend/API Jobs
('Backend Engineer', 'DataTech Solutions', 'Remote', 
'Backend engineer focusing on API development and data processing. Work with large-scale distributed systems.',
'Python, Django, PostgreSQL, Redis, AWS, Docker, REST APIs, 3+ years experience',
95000, 140000, 'https://example.com/jobs/6', '2024-01-10', true),

('Senior Backend Developer', 'FinanceApp Ltd.', 'Boston, MA', 
'Senior backend role in fintech. Build secure, scalable financial systems handling millions of transactions.',
'Java, Spring Boot, PostgreSQL, Kafka, Microservices, 5+ years experience',
130000, 190000, 'https://example.com/jobs/7', '2024-01-09', true),

-- Product/Management
('Product Manager', 'Growth Ventures', 'San Francisco, CA', 
'Product Manager role overseeing web and mobile applications. Work with engineering and design teams.',
'Product Strategy, Analytics, A/B Testing, Agile, SQL, 4+ years PM experience',
140000, 200000, 'https://example.com/jobs/8', '2024-01-08', true),

('Senior Product Manager', 'Enterprise Software Co.', 'Chicago, IL (Remote)', 
'Senior PM role for B2B software products. Lead product roadmap and strategy for enterprise clients.',
'B2B Product Management, Enterprise Software, Analytics, Leadership, 6+ years experience',
160000, 220000, 'https://example.com/jobs/9', '2024-01-07', true),

-- DevOps/Infrastructure
('DevOps Engineer', 'CloudScale Systems', 'Denver, CO', 
'DevOps engineer managing cloud infrastructure and CI/CD pipelines. Focus on automation and reliability.',
'AWS, Docker, Kubernetes, Terraform, CI/CD, Python, 3+ years experience',
105000, 155000, 'https://example.com/jobs/10', '2024-01-06', true),

-- UI/UX Design
('Senior UX Designer', 'DesignForward', 'Los Angeles, CA (Remote)', 
'Senior UX Designer creating user-centered design solutions. Lead design research and prototyping.',
'UX Design, Figma, User Research, Prototyping, Design Systems, 5+ years experience',
90000, 140000, 'https://example.com/jobs/11', '2024-01-05', true),

-- Mobile Development
('React Native Developer', 'MobileFirst Inc.', 'Miami, FL', 
'React Native developer building cross-platform mobile applications. Work on consumer-facing apps.',
'React Native, React, JavaScript, iOS, Android, Mobile Design, 3+ years experience',
95000, 145000, 'https://example.com/jobs/12', '2024-01-04', true),

-- Data Science/AI
('Data Scientist', 'AI Innovations Lab', 'Remote', 
'Data Scientist role working on machine learning models and data analysis. Python and ML focus.',
'Python, Pandas, Scikit-learn, TensorFlow, SQL, Statistics, 3+ years experience',
110000, 170000, 'https://example.com/jobs/13', '2024-01-03', true),

-- Quality Assurance
('QA Engineer', 'QualityFirst Software', 'Portland, OR', 
'QA Engineer developing automated test suites and ensuring software quality.',
'Test Automation, Selenium, Jest, API Testing, Agile, 2+ years experience',
75000, 110000, 'https://example.com/jobs/14', '2024-01-02', true),

-- Entry Level
('Junior Frontend Developer', 'LearnTech Startup', 'Remote', 
'Junior Frontend Developer position perfect for new graduates. Great mentorship and learning opportunities.',
'JavaScript, React, HTML, CSS, Git, Fresh graduate or 1+ year experience',
60000, 85000, 'https://example.com/jobs/15', '2024-01-01', true);

-- Add some additional recent jobs
INSERT INTO jobs (title, company, location, description, requirements, salary_min, salary_max, source_url, posted_date, is_active) VALUES

('TypeScript Developer', 'TypeSafe Corp', 'Remote', 
'TypeScript specialist building type-safe applications. Work with modern frameworks and tools.',
'TypeScript, React, Node.js, GraphQL, Testing, 3+ years experience',
105000, 155000, 'https://example.com/jobs/16', CURRENT_DATE - INTERVAL '1 day', true),

('Next.js Developer', 'Modern Web Co.', 'San Diego, CA (Remote)', 
'Next.js developer building server-side rendered applications. Focus on performance and SEO.',
'Next.js, React, TypeScript, Vercel, API Routes, 2+ years experience',
90000, 135000, 'https://example.com/jobs/17', CURRENT_DATE - INTERVAL '2 days', true),

('Tailwind CSS Specialist', 'Design Systems Inc.', 'Remote', 
'Frontend developer specializing in Tailwind CSS and component libraries. Build design systems.',
'Tailwind CSS, React, Design Systems, Figma, Component Libraries, 3+ years experience',
85000, 125000, 'https://example.com/jobs/18', CURRENT_DATE - INTERVAL '3 days', true);

-- Update job statistics
UPDATE jobs SET 
  posted_date = CURRENT_DATE - INTERVAL '1 day' 
WHERE id = (SELECT id FROM jobs ORDER BY created_at DESC LIMIT 1); 