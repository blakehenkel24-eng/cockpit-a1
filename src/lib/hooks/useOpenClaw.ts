/**
 * OpenClaw React Hooks
 * React hooks for interacting with the OpenClaw Gateway
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  GatewayStatus,
  CronJob,
  AgentSession,
  AgentSpawnRequest,
  AgentSpawnResponse,
  MessageResponse,
  CronRunResponse,
} from '../openclaw';

// Gateway configuration
const GATEWAY_URL = process.env.NEXT_PUBLIC_OPENCLAW_GATEWAY_URL || 'http://127.0.0.1:18789';

// ============ useGatewayStatus ============

interface UseGatewayStatusReturn {
  status: GatewayStatus | null;
  isOnline: boolean;
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

/**
 * Hook for real-time gateway connection status
 * Polls the gateway status endpoint at regular intervals
 */
export function useGatewayStatus(
  pollInterval: number = 5000
): UseGatewayStatusReturn {
  const [status, setStatus] = useState<GatewayStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/openclaw/status');
      if (!response.ok) {
        throw new Error(`Failed to fetch status: ${response.statusText}`);
      }
      const data = await response.json();
      setStatus(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Set offline status when error occurs
      setStatus({
        status: 'offline',
        port: 18789,
        mode: 'local',
        bind: 'loopback',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    await fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    // Initial fetch
    fetchStatus();

    // Set up polling
    intervalRef.current = setInterval(fetchStatus, pollInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchStatus, pollInterval]);

  return {
    status,
    isOnline: status?.status === 'online',
    isLoading,
    error,
    refresh,
  };
}

// ============ useCronJobs ============

interface UseCronJobsReturn {
  jobs: CronJob[];
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  runJob: (jobId: string) => Promise<CronRunResponse>;
  isRunning: boolean;
}

/**
 * Hook for fetching and managing cron jobs
 */
export function useCronJobs(): UseCronJobsReturn {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const fetchJobs = useCallback(async () => {
    try {
      const response = await fetch('/api/openclaw/cron');
      if (!response.ok) {
        throw new Error(`Failed to fetch cron jobs: ${response.statusText}`);
      }
      const data = await response.json();
      setJobs(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    await fetchJobs();
  }, [fetchJobs]);

  const runJob = useCallback(async (jobId: string): Promise<CronRunResponse> => {
    setIsRunning(true);
    try {
      const response = await fetch('/api/openclaw/cron', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to run job: ${response.statusText}`);
      }
      
      const result = await response.json();
      // Refresh the jobs list after running
      await refresh();
      return result;
    } catch (err) {
      throw err;
    } finally {
      setIsRunning(false);
    }
  }, [refresh]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return {
    jobs,
    isLoading,
    error,
    refresh,
    runJob,
    isRunning,
  };
}

// ============ useAgents ============

interface UseAgentsReturn {
  agents: AgentSession[];
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

/**
 * Hook for fetching active agents/sessions
 */
export function useAgents(
  pollInterval: number = 5000
): UseAgentsReturn {
  const [agents, setAgents] = useState<AgentSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAgents = useCallback(async () => {
    try {
      const response = await fetch('/api/openclaw/agents');
      if (!response.ok) {
        throw new Error(`Failed to fetch agents: ${response.statusText}`);
      }
      const data = await response.json();
      setAgents(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setAgents([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    await fetchAgents();
  }, [fetchAgents]);

  useEffect(() => {
    fetchAgents();

    const interval = setInterval(fetchAgents, pollInterval);
    return () => clearInterval(interval);
  }, [fetchAgents, pollInterval]);

  return {
    agents,
    isLoading,
    error,
    refresh,
  };
}

// ============ useAgentActions ============

interface UseAgentActionsReturn {
  spawn: (request: AgentSpawnRequest) => Promise<AgentSpawnResponse>;
  sendMessage: (agentId: string, message: string) => Promise<MessageResponse>;
  kill: (agentId: string) => Promise<boolean>;
  isSpawning: boolean;
  isSending: boolean;
  isKilling: boolean;
}

/**
 * Hook for agent actions: spawn, send messages, kill
 */
export function useAgentActions(): UseAgentActionsReturn {
  const [isSpawning, setIsSpawning] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isKilling, setIsKilling] = useState(false);

  const spawn = useCallback(async (
    request: AgentSpawnRequest
  ): Promise<AgentSpawnResponse> => {
    setIsSpawning(true);
    try {
      const response = await fetch('/api/openclaw/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Failed to spawn agent: ${response.statusText}`);
      }

      return await response.json();
    } finally {
      setIsSpawning(false);
    }
  }, []);

  const sendMessage = useCallback(async (
    agentId: string,
    message: string
  ): Promise<MessageResponse> => {
    setIsSending(true);
    try {
      const response = await fetch(`/api/openclaw/agents/${agentId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.statusText}`);
      }

      return await response.json();
    } finally {
      setIsSending(false);
    }
  }, []);

  const kill = useCallback(async (agentId: string): Promise<boolean> => {
    setIsKilling(true);
    try {
      const response = await fetch(`/api/openclaw/agents/${agentId}/kill`, {
        method: 'POST',
      });

      return response.ok;
    } catch {
      return false;
    } finally {
      setIsKilling(false);
    }
  }, []);

  return {
    spawn,
    sendMessage,
    kill,
    isSpawning,
    isSending,
    isKilling,
  };
}
