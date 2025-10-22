// lib/agent-client.ts
import type { 
  ChatRequest, 
  ChatResponse, 
  SearchRequest, 
  SearchResponse, 
  JobActionRequest, 
  TailorRequest, 
  TailorResponse, 
  Application, 
  HealthResponse 
} from '@/types/agent';

export const AGENT_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_AGENT_SERVICE_URL || 'http://localhost:8001',
  timeout: 30000, // 30 seconds
  retries: 3
};

export class TailorAIAgentClient {
  private baseUrl: string;
  
  constructor(baseUrl: string = AGENT_CONFIG.baseUrl) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`Agent API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    return this.request<ChatResponse>('/chat', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async searchJobs(request: SearchRequest): Promise<SearchResponse> {
    const params = new URLSearchParams({
      user_id: request.user_id,
      query: request.query,
      limit: (request.limit || 20).toString(),
    });
    
    if (request.linkedin_cookie) {
      params.append('linkedin_cookie', request.linkedin_cookie);
    }

    return this.request<SearchResponse>(`/search?${params}`);
  }

  async performJobAction(request: JobActionRequest): Promise<{ success: boolean; message: string }> {
    return this.request('/job-action', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async tailorMaterials(request: TailorRequest): Promise<TailorResponse> {
    return this.request<TailorResponse>('/tailor', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getApplications(userId: string, status?: string): Promise<Application[]> {
    const params = new URLSearchParams({ user_id: userId });
    if (status) params.append('status', status);
    
    return this.request<Application[]>(`/applications?${params}`);
  }

  async healthCheck(): Promise<HealthResponse> {
    return this.request<HealthResponse>('/health');
  }
}