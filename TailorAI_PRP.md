# TailorAI - Product Requirement Prompt (PRP)

## 🎯 Product Vision & Objectives

**Build TailorAI**: An AI-powered job application platform that automatically discovers relevant jobs, tailors resumes using AI, and tracks application progress - designed as a modern, scalable SaaS application.

### Core Value Proposition
- **Automated Job Discovery**: Scrape and aggregate jobs from multiple sources
- **AI-Powered Resume Tailoring**: Use OpenAI to customize resumes for specific positions
- **Intelligent Job Matching**: Algorithm-based job recommendations with match scoring
- **Application Tracking**: Comprehensive dashboard to manage job applications
- **Professional UI/UX**: Modern, accessible interface following established design patterns

---

## 🏗️ Technical Architecture Requirements

### Technology Stack
```
Frontend: Next.js 14 + React + TypeScript + Tailwind CSS
Backend: Next.js API Routes
Database: PostgreSQL via Supabase (free tier)
UI Components: shadcn/ui v4
AI Services: OpenAI API (GPT-3.5/4)
Job Scraping: Python + BeautifulSoup + GitHub Actions
Deployment: Vercel (free tier)
Authentication: NextAuth.js
```

### Infrastructure Requirements
- **Hosting**: Vercel free tier with auto-deployment from Git
- **Database**: Supabase PostgreSQL with real-time capabilities
- **Job Scraping**: GitHub Actions cron jobs (daily at 9 AM UTC)
- **AI Processing**: OpenAI API integration with error handling
- **Environment**: Development, staging, and production environments

---

## 📊 Database Schema Requirements

### Core Tables Implementation
```sql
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
```

### Performance Requirements
- Add indexes on frequently queried columns (title, location, user_id, status)
- Implement pagination for job listings (50 jobs per page)
- Cache job recommendations for 1 hour
- Optimize AI API calls to prevent rate limiting

---

## 🎨 Design System Implementation

### Color Palette Integration
```css
/* Primary Colors (Blue) - Main actions, branding */
--primary-50: #f0f9ff;
--primary-500: #0ea5e9;
--primary-600: #0284c7; /* Primary button background */
--primary-700: #0369a1; /* Hover states */

/* Semantic Colors for Status Indicators */
--success-100: #dcfce7; /* Success badge background */
--success-800: #15803d; /* Success text */
--warning-100: #fef3c7; /* Interview status */
--warning-800: #b45309;
--error-100: #fee2e2; /* Rejection status */
--error-800: #b91c1c;

/* Neutral Colors for UI Elements */
--neutral-0: #ffffff; /* Card backgrounds */
--neutral-100: #f5f5f5; /* Hover states */
--neutral-300: #d4d4d4; /* Borders */
--neutral-600: #525252; /* Secondary text */
--neutral-900: #171717; /* Primary text */
```

### Typography Implementation
```css
/* Font Stack */
font-family: 'Inter', system-ui, -apple-system, sans-serif;

/* Font Sizes */
--text-xs: 0.75rem; /* Badge text */
--text-sm: 0.875rem; /* Helper text */
--text-base: 1rem; /* Body text */
--text-lg: 1.125rem; /* Card titles */
--text-xl: 1.25rem; /* Section headers */
--text-2xl: 1.5rem; /* Page titles */

/* Font Weights */
--font-medium: 500; /* Buttons, labels */
--font-semibold: 600; /* Card titles */
--font-bold: 700; /* Page headers */
```

### Component Design Standards
```css
/* Cards */
.card {
  background: var(--neutral-0);
  border: 1px solid var(--neutral-200);
  border-radius: 0.75rem; /* xl radius */
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  padding: 1.5rem;
  transition: all 0.15s ease-in-out;
}

/* Buttons */
.button-primary {
  background: var(--primary-600);
  color: var(--neutral-0);
  border-radius: 0.5rem;
  font-weight: var(--font-medium);
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
}

/* Status Badges */
.badge-success { background: var(--success-100); color: var(--success-800); }
.badge-warning { background: var(--warning-100); color: var(--warning-800); }
.badge-error { background: var(--error-100); color: var(--error-800); }
```

---

## 🧩 Component Library Requirements

### Required shadcn/ui Components
Install and configure these components with TailorAI design system integration:

```bash
npx shadcn@latest add button card input badge form table dialog select textarea alert avatar tabs skeleton progress pagination
```

### Component Usage Specifications

#### 1. **Button Components**
- **Primary**: Job applications, profile saves (primary-600 background)
- **Secondary**: Save for later, cancel actions (neutral-0 background, neutral-300 border)
- **Ghost**: View details, secondary actions (transparent background)

#### 2. **Card Components**
- **Job Listing Cards**: Display job title, company, location, match score, skills
- **Application Status Cards**: Show application progress and status
- **Profile Summary Cards**: User information display

#### 3. **Form Components**
- **Input**: Job search, profile fields, authentication forms
- **Textarea**: Resume editing, cover letter display (min-height: 200px)
- **Select**: Location filters, salary ranges, application status
- **Form**: Complete form wrapper with validation

#### 4. **Data Display Components**
- **Table**: Application tracking with sortable columns
- **Badge**: Status indicators, skill tags, match scores
- **Avatar**: User profiles, company logos (with fallbacks)
- **Progress**: Application completion, profile setup progress

#### 5. **Navigation Components**
- **Tabs**: Dashboard sections (Recommendations, Applications, Saved Jobs, Profile)
- **Pagination**: Job search results navigation

#### 6. **Interactive Components**
- **Dialog**: Job application modals, profile editing
- **Alert**: Success confirmations, error messages, system notifications
- **Skeleton**: Loading states for job cards, tables, forms

---

## 🤖 AI Integration Requirements

### OpenAI API Implementation
```typescript
// Resume tailoring function
export async function tailorResume(
  originalResume: string, 
  jobDescription: string
): Promise<string> {
  const prompt = `
    Tailor this resume for the specific job posting below.
    Keep all information truthful but emphasize relevant skills and experience.
    Maintain professional formatting and structure.
    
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

// Cover letter generation
export async function generateCoverLetter(
  resume: string, 
  jobDescription: string, 
  company: string
): Promise<string> {
  // Implementation with 3-paragraph structure
  // Professional tone, company-specific customization
  // 500 token limit for conciseness
}
```

### AI Feature Requirements
- **Error Handling**: Graceful fallbacks when AI services are unavailable
- **Rate Limiting**: Implement request queuing to stay within API limits
- **Cost Optimization**: Cache results, use appropriate model (GPT-3.5 vs GPT-4)
- **Quality Assurance**: Validate AI outputs for formatting and appropriateness

---

## 🔍 Job Discovery & Matching

### Job Scraping Requirements
```python
# Daily job scraping via GitHub Actions
def scrape_job_sources():
    sources = [
        "Indeed.com",
        "LinkedIn Jobs (if possible)",
        "AngelList/Wellfound",
        "RemoteOK (for remote jobs)"
    ]
    
    # Scrape 50-100 jobs per source daily
    # Focus on tech positions initially
    # Store with deduplication logic
```

### Job Matching Algorithm
```typescript
export function calculateMatchScore(
  userSkills: string[],
  jobRequirements: string,
  userLocation: string,
  jobLocation: string,
  userSalaryTarget: number,
  jobSalaryRange: { min: number; max: number }
): number {
  // Weighted scoring algorithm:
  // Skills match: 50%
  // Location compatibility: 25%
  // Salary alignment: 25%
  
  // Return percentage match (0-100)
}
```

### Discovery Features
- **Smart Filtering**: Location, salary, remote options, job type
- **Saved Searches**: Persistent search queries with notifications
- **Match Scoring**: Visual indicators (badges) for job compatibility
- **New Job Alerts**: Daily email digest of new matches

---

## 📱 Frontend Application Structure

### Page Structure Requirements
```
/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── dashboard/
│   │   ├── page.tsx (Main dashboard with tabs)
│   │   ├── jobs/[id]/page.tsx (Job details)
│   │   └── applications/page.tsx (Application tracker)
│   ├── profile/
│   │   └── page.tsx (Profile management)
│   └── api/
│       ├── auth/route.ts
│       ├── jobs/route.ts
│       ├── applications/route.ts
│       └── tailor/route.ts
```

### Dashboard Tab Implementation
```tsx
<Tabs defaultValue="recommendations" className="w-full">
  <TabsList className="grid w-full grid-cols-4">
    <TabsTrigger value="recommendations">Job Recommendations</TabsTrigger>
    <TabsTrigger value="applications">My Applications</TabsTrigger>
    <TabsTrigger value="saved">Saved Jobs</TabsTrigger>
    <TabsTrigger value="profile">Profile Settings</TabsTrigger>
  </TabsList>
  
  <TabsContent value="recommendations">
    {/* Job recommendation cards with match scores */}
  </TabsContent>
  
  <TabsContent value="applications">
    {/* Application tracking table */}
  </TabsContent>
  
  <TabsContent value="saved">
    {/* Saved jobs grid */}
  </TabsContent>
  
  <TabsContent value="profile">
    {/* Profile editing forms */}
  </TabsContent>
</Tabs>
```

---

## 🚀 API Endpoints Requirements

### Authentication Endpoints
```typescript
// POST /api/auth/register
interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

// POST /api/auth/login
interface LoginRequest {
  email: string;
  password: string;
}
```

### Job Discovery Endpoints
```typescript
// GET /api/jobs?page=1&location=&salary=&remote=
interface JobsResponse {
  jobs: Job[];
  pagination: {
    page: number;
    totalPages: number;
    totalJobs: number;
  };
}

// GET /api/jobs/[id]
interface JobDetailsResponse {
  job: Job;
  matchScore: number;
  isApplied: boolean;
  isSaved: boolean;
}
```

### Application Management Endpoints
```typescript
// POST /api/applications
interface CreateApplicationRequest {
  jobId: string;
  tailoredResume: string;
  coverLetter: string;
  notes?: string;
}

// PATCH /api/applications/[id]
interface UpdateApplicationRequest {
  status: 'saved' | 'applied' | 'interview' | 'rejected' | 'offer';
  notes?: string;
}
```

### AI Service Endpoints
```typescript
// POST /api/tailor
interface TailorRequest {
  resumeText: string;
  jobDescription: string;
}

interface TailorResponse {
  tailoredResume: string;
  coverLetter: string;
  processingTime: number;
}
```

---

## 📊 Analytics & Tracking Requirements

### User Metrics Dashboard
- **Application Success Rate**: Percentage of applications leading to interviews
- **Match Score Accuracy**: Correlation between match scores and application outcomes
- **Time Metrics**: Average time from job discovery to application
- **AI Usage**: Resume tailoring frequency and effectiveness

### System Metrics
- **Job Discovery**: Number of new jobs scraped daily
- **API Performance**: Response times for AI services
- **User Engagement**: Daily/weekly active users, session duration
- **Error Tracking**: Failed AI requests, scraping issues

---

## 🔐 Security & Privacy Requirements

### Data Protection
- **Password Security**: Bcrypt hashing with salt rounds
- **API Security**: Rate limiting, request validation, CORS configuration
- **Data Privacy**: GDPR compliance, user data export/deletion
- **Resume Security**: Encrypt stored resume content

### Authentication
- **Session Management**: Secure JWT tokens with expiration
- **Password Requirements**: Minimum 8 characters, complexity validation
- **Account Recovery**: Email-based password reset flow
- **Multi-factor Authentication**: Optional 2FA for enhanced security

---

## 📱 Responsive Design Requirements

### Breakpoint Implementation
```css
/* Mobile First Approach */
.dashboard-grid {
  grid-template-columns: 1fr; /* Mobile: Single column */
}

@media (min-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr 1fr; /* Tablet: Two columns */
  }
}

@media (min-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: 1fr 2fr 1fr; /* Desktop: Three columns */
  }
}
```

### Mobile Optimization
- **Touch Targets**: Minimum 44px tap targets for mobile
- **Navigation**: Collapsible sidebar for mobile
- **Tables**: Horizontal scroll with sticky headers
- **Forms**: Stack form fields vertically on mobile

---

## 🧪 Testing Requirements

### Test Coverage
- **Unit Tests**: All utility functions (job matching, API helpers)
- **Integration Tests**: API endpoints with database operations
- **E2E Tests**: Critical user flows (register → profile setup → job application)
- **AI Testing**: Mock OpenAI responses for consistent testing

### Quality Assurance
- **Performance**: Page load times under 3 seconds
- **Accessibility**: WCAG 2.1 AA compliance
- **Browser Support**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile Testing**: iOS Safari, Android Chrome

---

## 🚀 Deployment & DevOps

### CI/CD Pipeline
```yaml
# GitHub Actions workflow
name: Deploy TailorAI
on:
  push:
    branches: [main]
  
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

### Environment Configuration
```bash
# Production Environment Variables
OPENAI_API_KEY=sk-prod-key
SUPABASE_URL=https://prod-project.supabase.co
SUPABASE_ANON_KEY=prod-anon-key
NEXTAUTH_SECRET=prod-secret
NEXTAUTH_URL=https://tailorai.com
```

---

## 📈 Success Metrics & KPIs

### Product Metrics
- **User Acquisition**: 100 registered users in first month
- **User Engagement**: 70% of users apply to at least one job within first week
- **AI Effectiveness**: 80% of users report improved interview rates
- **Platform Adoption**: 50% weekly active user rate

### Technical Metrics
- **Performance**: 99% uptime, <3s page load times
- **Cost Efficiency**: OpenAI costs under $50/month for first 100 users
- **Data Quality**: 95% accuracy in job scraping and deduplication
- **User Satisfaction**: 4.5+ star rating, <1% churn rate

---

## 🎯 Implementation Timeline

### Phase 1: Foundation (Weeks 1-2)
- [ ] Next.js project setup with TypeScript and Tailwind
- [ ] Supabase database configuration and schema implementation
- [ ] Basic authentication system with NextAuth.js
- [ ] shadcn/ui component library installation and theming

### Phase 2: Core Features (Weeks 3-4)
- [ ] Job discovery dashboard with filtering
- [ ] OpenAI integration for resume tailoring
- [ ] Application tracking system
- [ ] Job matching algorithm implementation

### Phase 3: Enhancement (Weeks 5-6)
- [ ] Advanced UI/UX polish with animations
- [ ] Cover letter generation feature
- [ ] Email notifications system
- [ ] Performance optimization and caching

### Phase 4: Production (Weeks 7-8)
- [ ] Comprehensive testing suite
- [ ] Security audit and hardening
- [ ] Production deployment and monitoring
- [ ] Documentation and user guides

---

This PRP provides a complete blueprint for building TailorAI as a modern, scalable job application platform. Follow this specification to create a professional-grade application that delivers real value to job seekers through AI-powered automation and intelligent job matching. 