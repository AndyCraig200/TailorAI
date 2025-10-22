// hooks/useAgent.ts
import { useState, useCallback } from 'react';
import { TailorAIAgentClient } from '@/lib/agent-client';
import type { Job, ChatMessage } from '@/types/agent';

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