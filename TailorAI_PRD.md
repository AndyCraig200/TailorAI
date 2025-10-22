# TailorAI - Personal Project Technical Spec

## 1. Simplified Architecture

### 1.1 Tech Stack
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Job Scraper   │
│   (Next.js)     │◄──►│   (Next.js)     │◄──►│   (Python)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Vercel        │    │   PostgreSQL    │    │   OpenAI API    │
│   (Deployment)  │    │   (Supabase)    │    │   (AI Services) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

**Full Stack:** Next.js 14 (frontend + API routes)
**Database:** PostgreSQL via Supabase (free tier)
**Deployment:** Vercel (free tier)
**AI:** OpenAI API (pay-per-use)
**Job Scraping:** Simple Python script + GitHub Actions cron

---

## 2. Minimal Database Schema

```sql
-- Core tables only
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200),
    title VARCHAR(200),
    skills TEXT[], -- Simple array
    location VARCHAR(200),
    target_salary INTEGER,
    resume_text TEXT, -- Store as plain text
    created_at TIMESTAMP DEFAULT NOW()
);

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

CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    job_id UUID REFERENCES jobs(id),
    status VARCHAR(50) DEFAULT 'saved', -- saved, applied, interview, rejected, offer
    tailored_resume TEXT,
    cover_letter TEXT,
    notes TEXT,
    applied_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Simple indexes
CREATE INDEX idx_jobs_title ON jobs(title);
CREATE INDEX idx_jobs_location ON jobs(location);
CREATE INDEX idx_applications_user ON applications(user_id, status);
```

---

## 3. Simplified API Structure

```typescript
// app/api/auth/route.ts
export async function POST(request: Request) {
  // Simple email/password auth with cookies
}

// app/api/jobs/route.ts
export async function GET(request: Request) {
  // Return paginated jobs with basic filtering
}

// app/api/applications/route.ts
export async function POST(request: Request) {
  // Save job application with AI-tailored resume
}

// app/api/tailor/route.ts
export async function POST(request: Request) {
  // Use OpenAI to tailor resume for specific job
}
```

---

## 4. Core Features (MVP)

### 4.1 Job Discovery (Simplified)
```python
# scraper/simple_scraper.py
import requests
from bs4 import BeautifulSoup
import json

def scrape_indeed_jobs(keywords, location, limit=50):
    """Simple Indeed scraper - runs daily via GitHub Actions"""
    jobs = []
    
    # Basic scraping with rate limiting
    for page in range(3):  # First 3 pages only
        url = f"https://indeed.com/jobs?q={keywords}&l={location}&start={page*10}"
        response = requests.get(url, headers={'User-Agent': 'JobBot 1.0'})
        soup = BeautifulSoup(response.content, 'html.parser')
        
        for job_card in soup.find_all('div', class_='job_seen_beacon'):
            job = extract_job_data(job_card)
            if job:
                jobs.append(job)
    
    return jobs

def save_to_supabase(jobs):
    """Save scraped jobs to database"""
    # Simple bulk insert
    pass
```

### 4.2 AI Resume Tailoring
```typescript
// lib/ai-tailor.ts
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function tailorResume(originalResume: string, jobDescription: string) {
  const prompt = `
    Please tailor this resume for the job posting below. 
    Keep all information truthful but emphasize relevant skills and experience.
    
    Original Resume:
    ${originalResume}
    
    Job Description:
    ${jobDescription}
    
    Return only the tailored resume text:
  `;

  const response = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1000,
    temperature: 0.3,
  });

  return response.choices[0]?.message?.content || originalResume;
}

export async function generateCoverLetter(resume: string, jobDescription: string, company: string) {
  const prompt = `
    Write a professional cover letter based on this resume and job posting.
    
    Resume: ${resume}
    Job: ${jobDescription}
    Company: ${company}
    
    Keep it concise (3 paragraphs max):
  `;

  const response = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 500,
    temperature: 0.4,
  });

  return response.choices[0]?.message?.content || '';
}
```

### 4.3 Simple Job Matching
```typescript
// lib/job-matcher.ts
export function calculateSimpleMatchScore(
  userSkills: string[],
  jobRequirements: string,
  userLocation: string,
  jobLocation: string
): number {
  let score = 0;
  
  // Skills matching (70% weight)
  const skillMatches = userSkills.filter(skill => 
    jobRequirements.toLowerCase().includes(skill.toLowerCase())
  );
  const skillScore = skillMatches.length / userSkills.length;
  
  // Location matching (30% weight)
  const locationScore = userLocation.toLowerCase().includes(jobLocation.toLowerCase()) ? 1 : 0.5;
  
  score = (skillScore * 0.7) + (locationScore * 0.3);
  return Math.round(score * 100) / 100; // Round to 2 decimals
}

export function getJobRecommendations(jobs: Job[], userProfile: Profile) {
  return jobs
    .map(job => ({
      ...job,
      matchScore: calculateSimpleMatchScore(
        userProfile.skills,
        job.requirements,
        userProfile.location,
        job.location
      )
    }))
    .filter(job => job.matchScore > 0.3) // Only show decent matches
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 20); // Top 20 matches
}
```

---

## 5. Simple Frontend Components

### 5.1 Job Dashboard
```tsx
// app/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import JobCard from '@/components/JobCard';
import { getJobRecommendations } from '@/lib/job-matcher';

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/jobs')
      .then(res => res.json())
      .then(data => {
        setJobs(data.jobs);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading jobs...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Job Recommendations</h1>
      <div className="space-y-4">
        {jobs.map(job => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </div>
  );
}
```

### 5.2 Application Tracker
```tsx
// components/ApplicationTracker.tsx
import { useState } from 'react';

const StatusBadge = ({ status }: { status: string }) => {
  const colors = {
    saved: 'bg-gray-100 text-gray-800',
    applied: 'bg-blue-100 text-blue-800',
    interview: 'bg-yellow-100 text-yellow-800',
    offer: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs ${colors[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default function ApplicationTracker({ applications }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">My Applications</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">Company</th>
              <th className="text-left p-2">Position</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Applied</th>
            </tr>
          </thead>
          <tbody>
            {applications.map(app => (
              <tr key={app.id} className="border-b">
                <td className="p-2">{app.job.company}</td>
                <td className="p-2">{app.job.title}</td>
                <td className="p-2"><StatusBadge status={app.status} /></td>
                <td className="p-2">{app.applied_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

---

## 6. Deployment Setup

### 6.1 Environment Variables
```bash
# .env.local
OPENAI_API_KEY=sk-your-key-here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000
```

### 6.2 Automated Job Scraping
```yaml
# .github/workflows/scrape-jobs.yml
name: Daily Job Scraping

on:
  schedule:
    - cron: '0 9 * * *'  # Daily at 9 AM UTC
  workflow_dispatch:  # Manual trigger

jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.9'
      
      - name: Install dependencies
        run: |
          cd scraper
          pip install requests beautifulsoup4 python-dotenv supabase
      
      - name: Run scraper
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_KEY: ${{ secrets.SUPABASE_KEY }}
        run: |
          cd scraper
          python scrape_jobs.py
```

### 6.3 Simple Deployment
```json
// vercel.json
{
  "build": {
    "env": {
      "OPENAI_API_KEY": "@openai-api-key",
      "SUPABASE_URL": "@supabase-url",
      "SUPABASE_ANON_KEY": "@supabase-anon-key"
    }
  }
}
```

---

## 7. Development Phases (Simplified)

### Phase 1: Basic Setup (Week 1-2)
- [x] Next.js project with Tailwind CSS
- [x] Supabase database setup
- [x] Basic authentication (email/password)
- [x] Simple job listing page

### Phase 2: Core Features (Week 3-4)
- [x] Job scraping script (Indeed only)
- [x] Basic job matching algorithm
- [x] OpenAI integration for resume tailoring
- [x] Application tracking

### Phase 3: Polish (Week 5-6)
- [x] Improved UI/UX
- [x] Cover letter generation
- [x] Application status updates
- [x] Basic analytics (application success rate)

### Phase 4: Enhancements (Optional)
- [ ] Chrome extension for easy job saving
- [ ] Email notifications for new matches
- [ ] Export applications to CSV
- [ ] Basic company research

---

## 8. Cost Estimation (Monthly)

- **Vercel Hosting:** Free (hobby plan)
- **Supabase Database:** Free (up to 500MB)
- **OpenAI API:** ~$10-30 (depending on usage)
- **Domain:** ~$12/year
- **Total:** $10-30/month

---

## 9. Getting Started

### 9.1 Quick Setup
```bash
# 1. Clone and setup
npx create-next-app@latest tailorai --typescript --tailwind --eslint
cd tailorai

# 2. Install dependencies
npm install @supabase/supabase-js openai next-auth

# 3. Setup environment
cp .env.example .env.local
# Fill in your API keys

# 4. Run development server
npm run dev
```

### 9.2 Database Setup
```sql
-- Run in Supabase SQL editor
-- Copy the schema from section 2 above
```

This simplified version focuses on what you can realistically build and maintain as a solo developer while still delivering the core value proposition of automated job discovery and AI-powered resume tailoring! 