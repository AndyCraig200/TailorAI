# TailorAI Job Search Agent - Frontend Integration Guide

## Overview

The TailorAI Job Search Agent is a conversational AI service that provides intelligent job search, application assistance, and career guidance. This guide outlines how to integrate the agent into your Next.js webapp.

## Service Architecture

```mermaid
graph LR
    A[Next.js Frontend] --> B[Agent API Server]
    B --> C[TailorAI MCP Server]
    B --> D[Indeed MCP Server]
    B --> E[LinkedIn Integration]
    C --> F[Supabase Database]
```

**Service URL:** `http://localhost:8001` (development) | `https://agent.tailorai.com` (production)

---

## API Reference

### Base Configuration

```typescript
// lib/agent-client.ts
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
}
```

### TypeScript Interfaces

```typescript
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
```

---

## Core Integration Methods

### 1. Chat Interface

```typescript
// lib/agent-client.ts (continued)
export class TailorAIAgentClient {
  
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
```

### 2. React Hook for Agent Integration

```typescript
// hooks/useAgent.ts
import { useState, useCallback } from 'react';
import { TailorAIAgentClient } from '@/lib/agent-client';
import type { ChatRequest, ChatResponse, Job } from '@/types/agent';

interface UseAgentOptions {
  userId: string;
  linkedinCookie?: string;
}

interface UseAgentReturn {
  messages: ChatMessage[];
  jobs: Job[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (message: string) => Promise<void>;
  searchJobs: (query: string) => Promise<void>;
  saveJob: (job: Job) => Promise<void>;
  applyToJob: (job: Job) => Promise<void>;
  clearError: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
  jobs?: Job[];
  actions?: JobAction[];
}

export function useAgent({ userId, linkedinCookie }: UseAgentOptions): UseAgentReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>();

  const client = new TailorAIAgentClient();

  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await client.chat({
        user_id: userId,
        message,
        session_id: sessionId,
        linkedin_cookie: linkedinCookie,
      });

      const agentMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: response.response,
        timestamp: new Date(),
        jobs: response.jobs,
        actions: response.actions,
      };

      setMessages(prev => [...prev, agentMessage]);
      setJobs(response.jobs);
      setSessionId(response.session_id);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  }, [userId, sessionId, linkedinCookie]);

  const searchJobs = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await client.searchJobs({
        user_id: userId,
        query,
        linkedin_cookie: linkedinCookie,
      });

      setJobs(response.jobs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search jobs');
    } finally {
      setIsLoading(false);
    }
  }, [userId, linkedinCookie]);

  const saveJob = useCallback(async (job: Job) => {
    try {
      await client.performJobAction({
        user_id: userId,
        job_data: job,
        action: 'save',
        linkedin_cookie: linkedinCookie,
      });
      
      // Optionally show success toast
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save job');
    }
  }, [userId, linkedinCookie]);

  const applyToJob = useCallback(async (job: Job) => {
    try {
      await client.performJobAction({
        user_id: userId,
        job_data: job,
        action: 'apply',
        linkedin_cookie: linkedinCookie,
      });
      
      // Optionally show success toast
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply to job');
    }
  }, [userId, linkedinCookie]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    messages,
    jobs,
    isLoading,
    error,
    sendMessage,
    searchJobs,
    saveJob,
    applyToJob,
    clearError,
  };
}
```

---

## React Components

### 1. Main Chat Interface

```tsx
// components/AgentChat.tsx
'use client';

import { useState } from 'react';
import { useAgent } from '@/hooks/useAgent';
import { JobCard } from './JobCard';
import { MessageBubble } from './MessageBubble';
import { LinkedInIntegration } from './LinkedInIntegration';

interface AgentChatProps {
  userId: string;
  className?: string;
}

export function AgentChat({ userId, className }: AgentChatProps) {
  const [input, setInput] = useState('');
  const [linkedinCookie, setLinkedinCookie] = useState<string>();
  const [showLinkedInSetup, setShowLinkedInSetup] = useState(false);
  
  const {
    messages,
    jobs,
    isLoading,
    error,
    sendMessage,
    saveJob,
    applyToJob,
    clearError,
  } = useAgent({ userId, linkedinCookie });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    await sendMessage(input);
    setInput('');
  };

  const handleLinkedInCookie = (cookie: string) => {
    setLinkedinCookie(cookie);
    setShowLinkedInSetup(false);
    // Optionally save to localStorage or user preferences
    localStorage.setItem(`linkedin_cookie_${userId}`, cookie);
  };

  return (
    <div className={`agent-chat-container ${className}`}>
      {/* Header */}
      <div className="chat-header p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">TailorAI Job Search Assistant</h2>
          <div className="flex items-center gap-2">
            {linkedinCookie ? (
              <span className="text-sm text-green-600 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                LinkedIn Connected
              </span>
            ) : (
              <button
                onClick={() => setShowLinkedInSetup(true)}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Connect LinkedIn
              </button>
            )}
          </div>
        </div>
      </div>

      {/* LinkedIn Setup Modal */}
      {showLinkedInSetup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <LinkedInIntegration
              onCookieUpdate={handleLinkedInCookie}
              onCancel={() => setShowLinkedInSetup(false)}
            />
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-banner p-4 bg-red-50 border border-red-200 text-red-700">
          <div className="flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="text-red-500 hover:text-red-700">
              ×
            </button>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="chat-messages flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            <h3 className="text-lg font-medium mb-2">Hello! I'm your AI job search assistant.</h3>
            <p className="text-sm">Ask me to find jobs, help with applications, or answer career questions.</p>
            <div className="mt-4 space-y-1 text-xs">
              <p>Try saying: "Find software engineer jobs in San Francisco"</p>
              <p>Or: "Help me improve my resume for data science roles"</p>
            </div>
          </div>
        )}

        {messages.map(message => (
          <div key={message.id}>
            <MessageBubble message={message} />
            {message.jobs && message.jobs.length > 0 && (
              <div className="jobs-grid mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {message.jobs.map(job => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSave={() => saveJob(job)}
                    onApply={() => applyToJob(job)}
                  />
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 text-gray-500">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
            <span>Agent is thinking...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="chat-input p-4 border-t bg-white">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me about jobs, applications, or career advice..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
```

### 2. Job Card Component

```tsx
// components/JobCard.tsx
import { Job } from '@/types/agent';

interface JobCardProps {
  job: Job;
  onSave: () => void;
  onApply: () => void;
  className?: string;
}

export function JobCard({ job, onSave, onApply, className }: JobCardProps) {
  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'linkedin':
        return '💼';
      case 'indeed':
        return '🔍';
      case 'tailorai':
        return '🎯';
      default:
        return '📋';
    }
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className={`job-card border rounded-lg p-4 hover:shadow-md transition-shadow ${className}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg line-clamp-2">{job.title}</h3>
          <p className="text-gray-600 font-medium">{job.company}</p>
          <p className="text-sm text-gray-500">{job.location}</p>
        </div>
        <div className="flex flex-col items-end space-y-1">
          <span className={`px-2 py-1 rounded text-xs font-medium ${getMatchColor(job.match_score)}`}>
            {job.match_score}% match
          </span>
          <span className="text-lg" title={`Source: ${job.source}`}>
            {getSourceIcon(job.source)}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-700 line-clamp-3 mb-3">
        {job.description}
      </p>

      {/* Match Reasons */}
      {job.reasons && job.reasons.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-600 mb-1">Why this matches:</p>
          <div className="flex flex-wrap gap-1">
            {job.reasons.slice(0, 3).map((reason, index) => (
              <span
                key={index}
                className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded"
              >
                {reason}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Salary */}
      {job.salary_range && (
        <p className="text-sm font-medium text-green-600 mb-3">
          {job.salary_range}
        </p>
      )}

      {/* Actions */}
      <div className="flex space-x-2">
        <button
          onClick={onSave}
          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors"
        >
          Save Job
        </button>
        <button
          onClick={onApply}
          className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          Apply Now
        </button>
      </div>

      {/* View Details Link */}
      {job.url && (
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center text-xs text-blue-600 hover:text-blue-800 mt-2"
        >
          View on {job.source} →
        </a>
      )}
    </div>
  );
}
```

### 3. Message Bubble Component

```tsx
// components/MessageBubble.tsx
import type { ChatMessage } from '@/hooks/useAgent';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-2 ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-900'
        }`}
      >
        <div className="whitespace-pre-wrap text-sm">
          {message.content}
        </div>
        <div className={`text-xs mt-1 ${isUser ? 'text-blue-100' : 'text-gray-500'}`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}
```

### 4. LinkedIn Integration Component

```tsx
// components/LinkedInIntegration.tsx
import { useState } from 'react';

interface LinkedInIntegrationProps {
  onCookieUpdate: (cookie: string) => void;
  onCancel: () => void;
}

export function LinkedInIntegration({ onCookieUpdate, onCancel }: LinkedInIntegrationProps) {
  const [cookie, setCookie] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cookie.trim()) return;

    setIsValidating(true);
    
    // Basic validation - check if it looks like a LinkedIn cookie
    if (!cookie.includes('li_at=')) {
      alert('Please paste a valid LinkedIn cookie that includes "li_at="');
      setIsValidating(false);
      return;
    }

    try {
      onCookieUpdate(cookie.trim());
    } catch (error) {
      alert('Failed to validate LinkedIn cookie. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="linkedin-integration">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Connect LinkedIn</h3>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
          ×
        </button>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
        Connect your LinkedIn account to get personalized job recommendations from your network.
      </p>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="linkedin-cookie" className="block text-sm font-medium text-gray-700 mb-2">
            LinkedIn Cookie
          </label>
          <textarea
            id="linkedin-cookie"
            value={cookie}
            onChange={(e) => setCookie(e.target.value)}
            placeholder="Paste your LinkedIn cookie here (li_at=...)"
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
            required
          />
        </div>
        
        <div className="flex space-x-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!cookie.trim() || isValidating}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isValidating ? 'Validating...' : 'Connect'}
          </button>
        </div>
      </form>
      
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-blue-600 hover:text-blue-800">
          How to get your LinkedIn cookie
        </summary>
        <ol className="mt-2 ml-4 list-decimal space-y-1 text-gray-600">
          <li>Log into LinkedIn in your browser</li>
          <li>Open Developer Tools (F12 or right-click → Inspect)</li>
          <li>Go to Application → Storage → Cookies → linkedin.com</li>
          <li>Find and copy the "li_at" cookie value</li>
          <li>Paste the entire cookie string here</li>
        </ol>
        <p className="mt-2 text-xs text-gray-500">
          Your cookie is encrypted and stored securely. You can revoke access anytime.
        </p>
      </details>
    </div>
  );
}
```

---

## Environment Configuration

```bash
# .env.local
NEXT_PUBLIC_AGENT_SERVICE_URL=http://localhost:8001
AGENT_SERVICE_INTERNAL_URL=http://job-search-agent:8000
```

```bash
# .env.production
NEXT_PUBLIC_AGENT_SERVICE_URL=https://agent.tailorai.com
AGENT_SERVICE_INTERNAL_URL=https://agent-internal.tailorai.com
```

---

## Usage Examples

### 1. Basic Chat Page

```tsx
// app/chat/page.tsx
import { AgentChat } from '@/components/AgentChat';
import { getServerSession } from 'next-auth';

export default async function ChatPage() {
  const session = await getServerSession();
  
  if (!session?.user?.id) {
    return <div>Please log in to use the job search assistant.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <AgentChat 
          userId={session.user.id}
          className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg h-[600px] flex flex-col"
        />
      </div>
    </div>
  );
}
```

### 2. Job Search Integration

```tsx
// app/jobs/search/page.tsx
'use client';

import { useState } from 'react';
import { useAgent } from '@/hooks/useAgent';
import { JobCard } from '@/components/JobCard';

export default function JobSearchPage() {
  const [query, setQuery] = useState('');
  const { jobs, isLoading, searchJobs, saveJob, applyToJob } = useAgent({ 
    userId: 'user-id' // Get from session
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      searchJobs(query);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Job Search</h1>
      
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex space-x-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for jobs (e.g., 'React developer in NYC')"
            className="flex-1 px-4 py-2 border rounded-lg"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {jobs.map(job => (
          <JobCard
            key={job.id}
            job={job}
            onSave={() => saveJob(job)}
            onApply={() => applyToJob(job)}
          />
        ))}
      </div>
    </div>
  );
}
```

### 3. API Route Example

```typescript
// app/api/agent/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { TailorAIAgentClient } from '@/lib/agent-client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, linkedin_cookie } = await request.json();
    
    const client = new TailorAIAgentClient(process.env.AGENT_SERVICE_INTERNAL_URL);
    
    const response = await client.chat({
      user_id: session.user.id,
      message,
      linkedin_cookie,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('Agent chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
```

---

## Error Handling

```typescript
// lib/agent-error-handler.ts
export class AgentError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'AgentError';
  }
}

export function handleAgentError(error: unknown): AgentError {
  if (error instanceof AgentError) {
    return error;
  }
  
  if (error instanceof Response) {
    return new AgentError(
      `Agent service error: ${error.statusText}`,
      error.status
    );
  }
  
  if (error instanceof Error) {
    return new AgentError(error.message);
  }
  
  return new AgentError('Unknown agent error');
}

// Usage in components
try {
  await sendMessage(input);
} catch (error) {
  const agentError = handleAgentError(error);
  setError(agentError.message);
  
  // Log for debugging
  console.error('Agent error:', agentError);
}
```

---

## Performance Optimization

### 1. Request Caching

```typescript
// lib/agent-cache.ts
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function getCachedResponse<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

export function setCachedResponse<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}
```

### 2. Debounced Search

```typescript
// hooks/useDebounce.ts
import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Usage in search component
const debouncedQuery = useDebounce(query, 300);

useEffect(() => {
  if (debouncedQuery) {
    searchJobs(debouncedQuery);
  }
}, [debouncedQuery]);
```

---

## Testing

```typescript
// __tests__/agent-client.test.ts
import { TailorAIAgentClient } from '@/lib/agent-client';

// Mock fetch
global.fetch = jest.fn();

describe('TailorAIAgentClient', () => {
  let client: TailorAIAgentClient;

  beforeEach(() => {
    client = new TailorAIAgentClient('http://localhost:8001');
    (fetch as jest.Mock).mockClear();
  });

  it('should send chat messages correctly', async () => {
    const mockResponse = {
      response: 'Hello! How can I help you?',
      session_id: '123',
      jobs: [],
      actions: [],
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await client.chat({
      user_id: 'user123',
      message: 'Hello',
    });

    expect(fetch).toHaveBeenCalledWith('http://localhost:8001/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'user123',
        message: 'Hello',
      }),
    });

    expect(result).toEqual(mockResponse);
  });
});
```

---

## Deployment Notes

### 1. Service Health Monitoring

```typescript
// lib/health-check.ts
export async function checkAgentHealth(): Promise<boolean> {
  try {
    const client = new TailorAIAgentClient();
    const health = await client.healthCheck();
    return health.status === 'healthy' && health.agent_initialized;
  } catch {
    return false;
  }
}

// Use in your app
useEffect(() => {
  const interval = setInterval(async () => {
    const isHealthy = await checkAgentHealth();
    if (!isHealthy) {
      // Show error banner or disable chat
      setServiceAvailable(false);
    }
  }, 30000); // Check every 30 seconds

  return () => clearInterval(interval);
}, []);
```

### 2. Graceful Degradation

```tsx
// components/AgentChatWithFallback.tsx
export function AgentChatWithFallback({ userId }: { userId: string }) {
  const [serviceAvailable, setServiceAvailable] = useState(true);

  if (!serviceAvailable) {
    return (
      <div className="p-8 text-center">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Agent Temporarily Unavailable
        </h3>
        <p className="text-gray-600 mb-4">
          Our AI assistant is currently offline. Please try again later.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  return <AgentChat userId={userId} />;
}
```

---

This integration guide provides everything needed to implement the TailorAI Job Search Agent into your Next.js application. The agent provides intelligent job search, application assistance, and LinkedIn integration while maintaining a clean, type-safe interface for your frontend team.