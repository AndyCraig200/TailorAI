// TailorAI Type Definitions

export interface User {
  id: string
  email: string
  password_hash?: string
  created_at: string
}

export interface Profile {
  id: string
  user_id: string
  name?: string
  title?: string
  skills?: string[]
  location?: string
  target_salary?: number
  resume_text?: string
  created_at: string
}

export interface Job {
  id: string
  title: string
  company?: string
  location?: string
  description?: string
  requirements?: string
  salary_min?: number
  salary_max?: number
  source_url?: string
  posted_date?: string
  is_active: boolean
  created_at: string
}

export interface JobWithMatchScore extends Job {
  match_score: number
}

export interface Application {
  id: string
  user_id: string
  job_id?: string
  status: ApplicationStatus
  tailored_resume?: string
  cover_letter?: string
  notes?: string
  applied_at?: string
  created_at: string
  job?: Job
}

export type ApplicationStatus = 
  | 'saved'
  | 'applied'
  | 'interview'
  | 'rejected'
  | 'offer'

export interface JobSearchFilters {
  location?: string
  salary_min?: number
  salary_max?: number
  remote?: boolean
  company?: string
  keywords?: string
}

export interface PaginationInfo {
  page: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
}

export interface JobsResponse {
  jobs: JobWithMatchScore[]
  pagination: PaginationInfo
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

// Form interfaces for React Hook Form
export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  email: string
  password: string
  confirmPassword: string
  name: string
}

export interface ProfileForm {
  name: string
  title: string
  skills: string[]
  location: string
  target_salary: number
  resume_text: string
}

export interface ApplicationForm {
  job_id: string
  tailored_resume: string
  cover_letter: string
  notes?: string
}

// OpenAI API interfaces
export interface TailorResumeRequest {
  resumeText: string
  jobDescription: string
}

export interface TailorResumeResponse {
  tailoredResume: string
  coverLetter: string
  processingTime: number
}

// Dashboard data interfaces
export interface DashboardStats {
  totalApplications: number
  activeApplications: number
  interviewsScheduled: number
  offersReceived: number
  averageMatchScore: number
}

export interface RecentActivity {
  id: string
  type: 'application' | 'interview' | 'offer' | 'rejection'
  title: string
  company: string
  date: string
}

// Notification interfaces
export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  timestamp: string
  read: boolean
} 