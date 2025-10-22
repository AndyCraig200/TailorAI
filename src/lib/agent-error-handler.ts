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

// Health check utility
export async function checkAgentHealth(): Promise<boolean> {
  try {
    const { TailorAIAgentClient } = await import('./agent-client');
    const client = new TailorAIAgentClient();
    const health = await client.healthCheck();
    return health.status === 'healthy' && health.agent_initialized;
  } catch {
    return false;
  }
}