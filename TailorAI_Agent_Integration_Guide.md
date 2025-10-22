# TailorAI Agent Integration Guide

This document outlines the specific modifications needed to integrate the Job Search Agent with the existing TailorAI Next.js application.

## 1. Required Modifications to Existing TailorAI App

### 1.1 Update Types (src/types/index.ts)

Add these new types to the existing type definitions:

```typescript
// Agent-related types
export interface AgentMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  jobs?: JobRecommendation[]
  metadata?: {
    intent?: string
    confidence?: number
    sources?: string[]
  }
}

export interface JobRecommendation extends Job {
  match_score: number
  source: 'linkedin' | 'indeed' | 'tailorai' | 'glassdoor'
  reasons?: string[]
  url?: string
}

export interface AgentSession {
  id: string
  user_id: string
  messages: AgentMessage[]
  context: {
    current_search?: JobSearchFilters
    recent_applications?: string[]
    preferences?: Profile
  }
  created_at: string
  updated_at: string
}

export interface AgentChatRequest {
  message: string
  session_id?: string
}

export interface AgentChatResponse {
  response: string
  session_id: string
  jobs?: JobRecommendation[]
  actions?: AgentAction[]
}

export interface AgentAction {
  type: 'save_job' | 'apply_job' | 'update_preferences' | 'schedule_reminder'
  data: any
  label: string
}
```

### 1.2 Update Navigation (Dashboard Component)

Modify `src/app/dashboard/components/dashboard-client.tsx` to include the Agent tab:

```typescript
// Add to the existing tabs
<TabsList className="grid w-full grid-cols-5">
  <TabsTrigger value="overview">Overview</TabsTrigger>
  <TabsTrigger value="jobs">
    <Briefcase className="w-4 h-4 mr-2" />
    Jobs
  </TabsTrigger>
  <TabsTrigger value="agent">
    <Brain className="w-4 h-4 mr-2" />
    AI Agent
  </TabsTrigger>
  <TabsTrigger value="applications">Applications</TabsTrigger>
  <TabsTrigger value="profile">Profile</TabsTrigger>
</TabsList>

// Add new TabsContent for agent
<TabsContent value="agent" className="space-y-4">
  <AgentChat />
</TabsContent>
```

### 1.3 Create Agent API Routes

Create `src/app/api/agent/chat/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const AGENT_SERVICE_URL = process.env.AGENT_SERVICE_URL || 'http://localhost:8001'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { message, session_id } = await request.json()

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // Forward request to Agent service
    const agentResponse = await fetch(`${AGENT_SERVICE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.AGENT_SERVICE_TOKEN}`
      },
      body: JSON.stringify({
        user_id: session.user.id,
        message: message.trim(),
        session_id: session_id
      })
    })

    if (!agentResponse.ok) {
      const errorText = await agentResponse.text()
      console.error('Agent service error:', errorText)
      return NextResponse.json(
        { error: 'Agent service unavailable' },
        { status: 503 }
      )
    }

    const data = await agentResponse.json()

    return NextResponse.json({
      response: data.response,
      session_id: data.session_id,
      jobs: data.jobs || [],
      actions: data.actions || []
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

Create `src/app/api/agent/action/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { action, job_data } = await request.json()

    switch (action) {
      case 'save_job':
        return await saveJobToDatabase(session.user.id, job_data)
      
      case 'apply_job':
        return await createJobApplication(session.user.id, job_data)
      
      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }

  } catch (error) {
    console.error('Agent action error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function saveJobToDatabase(userId: string, jobData: any) {
  // First, insert job if it doesn't exist
  const { data: existingJob, error: findError } = await supabase
    .from('jobs')
    .select('id')
    .eq('source_url', jobData.url)
    .single()

  let jobId = existingJob?.id

  if (!existingJob) {
    const { data: newJob, error: insertError } = await supabase
      .from('jobs')
      .insert({
        title: jobData.title,
        company: jobData.company,
        location: jobData.location,
        description: jobData.description,
        requirements: jobData.requirements,
        salary_min: jobData.salary_min,
        salary_max: jobData.salary_max,
        source_url: jobData.url,
        posted_date: jobData.posted_date,
        is_active: true
      })
      .select('id')
      .single()

    if (insertError) {
      console.error('Error inserting job:', insertError)
      return NextResponse.json({ error: 'Failed to save job' }, { status: 500 })
    }

    jobId = newJob.id
  }

  // Create application with 'saved' status
  const { data: application, error: appError } = await supabase
    .from('applications')
    .insert({
      user_id: userId,
      job_id: jobId,
      status: 'saved'
    })
    .select('id')
    .single()

  if (appError) {
    console.error('Error creating application:', appError)
    return NextResponse.json({ error: 'Failed to save application' }, { status: 500 })
  }

  return NextResponse.json({ 
    success: true, 
    application_id: application.id,
    job_id: jobId 
  })
}

async function createJobApplication(userId: string, jobData: any) {
  // Save job first
  const saveResult = await saveJobToDatabase(userId, jobData)
  
  if (!saveResult.ok) {
    return saveResult
  }

  const saveData = await saveResult.json()

  // Generate tailored resume and cover letter
  const AGENT_SERVICE_URL = process.env.AGENT_SERVICE_URL || 'http://localhost:8001'
  
  const tailorResponse = await fetch(`${AGENT_SERVICE_URL}/tailor`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.AGENT_SERVICE_TOKEN}`
    },
    body: JSON.stringify({
      user_id: userId,
      job_id: saveData.job_id
    })
  })

  if (!tailorResponse.ok) {
    return NextResponse.json({ 
      error: 'Failed to generate application materials' 
    }, { status: 500 })
  }

  const tailorData = await tailorResponse.json()

  // Update application with tailored materials
  const { error: updateError } = await supabase
    .from('applications')
    .update({
      status: 'applied',
      tailored_resume: tailorData.resume,
      cover_letter: tailorData.cover_letter,
      applied_at: new Date().toISOString()
    })
    .eq('id', saveData.application_id)

  if (updateError) {
    console.error('Error updating application:', updateError)
    return NextResponse.json({ 
      error: 'Failed to update application' 
    }, { status: 500 })
  }

  return NextResponse.json({ 
    success: true,
    application_id: saveData.application_id,
    resume: tailorData.resume,
    cover_letter: tailorData.cover_letter
  })
}
```

### 1.4 Create Agent Chat Component

Create `src/components/ui/agent-chat.tsx`:

```typescript
'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  Send, 
  Bot, 
  User, 
  ExternalLink, 
  Bookmark, 
  FileText,
  Clock,
  MapPin,
  DollarSign
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { AgentMessage, JobRecommendation, AgentAction } from '@/types'

interface AgentChatProps {
  className?: string
}

export default function AgentChat({ className }: AgentChatProps) {
  const [messages, setMessages] = useState<AgentMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string>()
  const [error, setError] = useState<string>()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Initialize with welcome message
    const welcomeMessage: AgentMessage = {
      id: 'welcome',
      role: 'agent',
      content: `👋 Hi! I'm your AI job search assistant. I can help you:

🔍 **Find jobs** across LinkedIn, Indeed, and other platforms
📝 **Apply automatically** with tailored resumes and cover letters
📊 **Track applications** and manage your job search
⚙️ **Update preferences** to get better matches

Try asking me something like:
• "Find remote software engineer jobs paying $100k+"
• "Show me my recent applications"
• "Help me apply to that Google job"

What would you like to do today?`,
      timestamp: new Date()
    }
    setMessages([welcomeMessage])
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage: AgentMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)
    setError(undefined)

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: input.trim(),
          session_id: sessionId
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to send message')
      }

      const data = await response.json()
      setSessionId(data.session_id)

      const agentMessage: AgentMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: data.response,
        jobs: data.jobs,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, agentMessage])

    } catch (error) {
      console.error('Error sending message:', error)
      setError(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleJobAction = async (job: JobRecommendation, action: 'save' | 'apply') => {
    try {
      setLoading(true)
      
      const response = await fetch('/api/agent/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: action === 'save' ? 'save_job' : 'apply_job',
          job_data: job
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Action failed')
      }

      const result = await response.json()
      
      // Show success message
      const successMessage: AgentMessage = {
        id: Date.now().toString(),
        role: 'agent',
        content: action === 'save' 
          ? `✅ Saved "${job.title}" at ${job.company} to your applications!`
          : `🚀 Applied to "${job.title}" at ${job.company}! I've tailored your resume and generated a cover letter.`,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, successMessage])

    } catch (error) {
      console.error('Job action error:', error)
      setError(error instanceof Error ? error.message : 'Action failed')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className={`flex flex-col h-[600px] ${className}`}>
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-gray-50 rounded-t-lg">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-3xl ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
              <div className={`flex items-start space-x-2 ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                {/* Avatar */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.role === 'user' ? 'bg-blue-500' : 'bg-gray-600'
                }`}>
                  {message.role === 'user' ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-white" />
                  )}
                </div>

                {/* Message Content */}
                <Card className={`${message.role === 'user' ? 'bg-blue-500 text-white' : 'bg-white'}`}>
                  <CardContent className="p-3">
                    <div className="whitespace-pre-wrap text-sm">
                      {message.content}
                    </div>
                    
                    {/* Job Recommendations */}
                    {message.jobs && message.jobs.length > 0 && (
                      <div className="mt-4 space-y-3">
                        <h4 className="font-semibold text-sm text-gray-900">Job Recommendations:</h4>
                        {message.jobs.map((job) => (
                          <JobRecommendationCard 
                            key={job.id} 
                            job={job} 
                            onAction={handleJobAction}
                            disabled={loading}
                          />
                        ))}
                      </div>
                    )}

                    {/* Timestamp */}
                    <div className={`text-xs mt-2 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                      {formatDistanceToNow(message.timestamp, { addSuffix: true })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-start space-x-2">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <Card className="bg-white">
                <CardContent className="p-3">
                  <div className="flex items-center space-x-2">
                    <div className="animate-pulse flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    </div>
                    <span className="text-sm text-gray-500">Thinking...</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Error Display */}
      {error && (
        <Alert className="m-4 border-red-200 bg-red-50">
          <AlertDescription className="text-red-700">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Input Area */}
      <div className="border-t bg-white p-4 rounded-b-lg">
        <div className="flex space-x-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me to find jobs, help with applications, or anything else..."
            className="flex-1 min-h-[50px] resize-none"
            disabled={loading}
          />
          <Button 
            onClick={sendMessage} 
            disabled={loading || !input.trim()}
            className="px-6"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <div className="text-xs text-gray-500 mt-2">
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
  )
}

interface JobRecommendationCardProps {
  job: JobRecommendation
  onAction: (job: JobRecommendation, action: 'save' | 'apply') => void
  disabled?: boolean
}

function JobRecommendationCard({ job, onAction, disabled }: JobRecommendationCardProps) {
  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Salary not specified'
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `$${min.toLocaleString()}+`
    if (max) return `Up to $${max.toLocaleString()}`
    return 'Salary not specified'
  }

  return (
    <Card className="border border-gray-200 bg-gray-50 text-gray-900">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <h5 className="font-semibold text-base mb-1">{job.title}</h5>
            <p className="text-gray-600 font-medium">{job.company}</p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-green-100 text-green-800">
              {job.match_score}% match
            </Badge>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              {job.source}
            </Badge>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          {job.location && (
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="w-4 h-4 mr-1" />
              {job.location}
            </div>
          )}
          
          {(job.salary_min || job.salary_max) && (
            <div className="flex items-center text-sm text-gray-600">
              <DollarSign className="w-4 h-4 mr-1" />
              {formatSalary(job.salary_min, job.salary_max)}
            </div>
          )}

          {job.posted_date && (
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="w-4 h-4 mr-1" />
              Posted {formatDistanceToNow(new Date(job.posted_date), { addSuffix: true })}
            </div>
          )}
        </div>

        {job.reasons && job.reasons.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-1">Why this matches:</p>
            <ul className="text-sm text-gray-600 space-y-1">
              {job.reasons.slice(0, 3).map((reason, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex space-x-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => onAction(job, 'save')}
            disabled={disabled}
            className="flex-1"
          >
            <Bookmark className="w-4 h-4 mr-1" />
            Save
          </Button>
          <Button 
            size="sm"
            onClick={() => onAction(job, 'apply')}
            disabled={disabled}
            className="flex-1"
          >
            <FileText className="w-4 h-4 mr-1" />
            Apply
          </Button>
          {job.url && (
            <Button 
              size="sm" 
              variant="ghost"
              onClick={() => window.open(job.url, '_blank')}
              disabled={disabled}
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
```

### 1.5 Environment Variables

Add to `.env.local`:

```bash
# Agent Service Configuration
AGENT_SERVICE_URL=http://localhost:8001
AGENT_SERVICE_TOKEN=your-secure-agent-token

# LinkedIn MCP Server (if running separately)
LINKEDIN_COOKIE=your-linkedin-cookie
```

### 1.6 Update Package.json

Add new dependencies:

```json
{
  "dependencies": {
    "date-fns": "^2.30.0",
    "lucide-react": "^0.294.0"
  }
}
```

## 2. Agent Service Setup

### 2.1 Create Docker Compose for Development

Create `docker-compose.dev.yml` in the TailorAI-Agent repository:

```yaml
version: '3.8'
services:
  tailorai-mcp-server:
    build:
      context: ./tailorai_mcp_server
      dockerfile: Dockerfile
    environment:
      - SUPABASE_URL=${SUPABASE_URL}
      - SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    ports:
      - "8002:8000"
    networks:
      - agent-network

  job-search-agent:
    build:
      context: ./job_search_agent
      dockerfile: Dockerfile
    environment:
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - TAILORAI_MCP_URL=http://tailorai-mcp-server:8000
      - LINKEDIN_MCP_URL=http://linkedin-mcp-server:8000
      - INDEED_MCP_URL=http://indeed-mcp-server:8000
    ports:
      - "8001:8000"
    depends_on:
      - tailorai-mcp-server
      - linkedin-mcp-server
      - indeed-mcp-server
    networks:
      - agent-network

  linkedin-mcp-server:
    image: stickerdaniel/linkedin-mcp-server:latest
    environment:
      - LINKEDIN_COOKIE=${LINKEDIN_COOKIE}
    ports:
      - "8003:8000"
    networks:
      - agent-network

  indeed-mcp-server:
    build:
      context: ./indeed_mcp_server
      dockerfile: Dockerfile
    ports:
      - "8004:8000"
    networks:
      - agent-network

networks:
  agent-network:
    driver: bridge
```

### 2.2 Development Commands

Add to TailorAI package.json:

```json
{
  "scripts": {
    "agent:dev": "docker-compose -f ../TailorAI-Agent/docker-compose.dev.yml up --build",
    "agent:stop": "docker-compose -f ../TailorAI-Agent/docker-compose.dev.yml down"
  }
}
```

## 3. Testing the Integration

### 3.1 Local Development Setup

1. **Start the agent services:**
   ```bash
   npm run agent:dev
   ```

2. **Start the Next.js app:**
   ```bash
   npm run dev
   ```

3. **Test the integration:**
   - Navigate to `/dashboard`
   - Click on the "AI Agent" tab
   - Try asking: "Find remote software jobs paying over $100k"

### 3.2 Integration Tests

Create `src/__tests__/agent-integration.test.ts`:

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SessionProvider } from 'next-auth/react'
import AgentChat from '@/components/ui/agent-chat'

// Mock the fetch API
global.fetch = jest.fn()

const mockSession = {
  user: { id: 'test-user-id', email: 'test@example.com' },
  expires: '2024-12-31'
}

describe('Agent Integration', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear()
  })

  it('should send message and display response', async () => {
    const mockResponse = {
      response: 'I found 5 great job matches for you!',
      session_id: 'test-session',
      jobs: [
        {
          id: '1',
          title: 'Software Engineer',
          company: 'Tech Corp',
          location: 'Remote',
          match_score: 95,
          source: 'linkedin'
        }
      ]
    }

    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    })

    render(
      <SessionProvider session={mockSession}>
        <AgentChat />
      </SessionProvider>
    )

    // Type a message
    const input = screen.getByPlaceholderText(/Ask me to find jobs/i)
    fireEvent.change(input, { target: { value: 'Find software jobs' } })

    // Send the message
    const sendButton = screen.getByRole('button', { name: /send/i })
    fireEvent.click(sendButton)

    // Wait for response
    await waitFor(() => {
      expect(screen.getByText('I found 5 great job matches for you!')).toBeInTheDocument()
      expect(screen.getByText('Software Engineer')).toBeInTheDocument()
      expect(screen.getByText('Tech Corp')).toBeInTheDocument()
    })

    // Verify API call
    expect(fetch).toHaveBeenCalledWith('/api/agent/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Find software jobs',
        session_id: undefined
      })
    })
  })

  it('should handle job save action', async () => {
    // Similar test for job actions...
  })
})
```

## 4. Production Deployment

### 4.1 Vercel Configuration

Update `vercel.json`:

```json
{
  "env": {
    "AGENT_SERVICE_URL": "@agent-service-url",
    "AGENT_SERVICE_TOKEN": "@agent-service-token"
  },
  "functions": {
    "src/app/api/agent/chat/route.ts": {
      "maxDuration": 30
    }
  }
}
```

### 4.2 Environment Variables

Set in Vercel dashboard:
- `AGENT_SERVICE_URL`: URL of deployed agent service
- `AGENT_SERVICE_TOKEN`: Secure token for agent authentication
- `ANTHROPIC_API_KEY`: Claude API key
- `LINKEDIN_COOKIE`: LinkedIn session cookie

This integration guide provides a complete roadmap for adding the AI agent to your existing TailorAI application while maintaining clean separation of concerns and allowing for independent development and deployment of the agent services.