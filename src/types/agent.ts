// types/agent.ts

export interface ChatRequest {
  user_id: string;
  message: string;
  session_id?: string;
  linkedin_cookie?: string; // Optional - for LinkedIn job integration
}

export interface ChatResponse {
  response: string;
  session_id: string;
  jobs: Job[];
  actions: JobAction[];
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  source: 'tailorai' | 'linkedin' | 'indeed';
  match_score: number;
  url?: string;
  posted_date?: string;
  salary_range?: string;
  job_type?: string;
  requirements?: string[];
  benefits?: string[];
  reasons?: string[]; // Why this job matches the user
}

export interface JobAction {
  type: 'save_job' | 'apply_job' | 'get_details' | 'refine_search';
  label: string;
  job_id?: string;
}

export interface JobActionRequest {
  user_id: string;
  job_data: Job;
  action: 'save' | 'apply';
  linkedin_cookie?: string;
}

export interface SearchRequest {
  user_id: string;
  query: string;
  limit?: number;
  linkedin_cookie?: string;
}

export interface SearchResponse {
  success: boolean;
  jobs: Job[];
  count: number;
}

export interface TailorRequest {
  user_id: string;
  job_id: string;
  materials?: {
    resume?: string;
    cover_letter?: string;
  };
}

export interface TailorResponse {
  success: boolean;
  tailored_resume?: string;
  cover_letter?: string;
  suggestions?: string[];
}

export interface Application {
  id: string;
  user_id: string;
  job_id: string;
  job_title: string;
  company_name: string;
  status: 'draft' | 'submitted' | 'interview' | 'rejected' | 'accepted';
  applied_at: string;
  materials: {
    resume?: string;
    cover_letter?: string;
  };
  notes?: string;
}

export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  agent_initialized: boolean;
  mcp_servers: string[];
  version: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
  jobs?: Job[];
  actions?: JobAction[];
}