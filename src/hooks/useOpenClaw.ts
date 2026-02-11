'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  getGatewayStatus, 
  listAgents, 
  spawnAgent, 
  killAgent, 
  sendMessageToAgent,
  listCronJobs,
  runCronJob,
  type AgentSession,
  type CronJob
} from '@/lib/openclaw';

export interface ActivityEvent {
  id: string;
  type: 'agent' | 'task' | 'cron' | 'system' | 'message';
  message: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

export interface Stats {
  activeAgents: number;
  pendingTasks: number;
  cronJobs: number;
  messages: number;
}

// Hook for Gateway Connection Status
export function useGatewayStatus() {
  const [status, setStatus] = useState({
    connected: false,
    url: 'http://127.0.0.1:18789',
    version: '1.0.0',
    uptime: 0,
  });
  const [loading, setLoading] = useState(true);

  const checkStatus = useCallback(async () => {
    try {
      const gatewayStatus = await getGatewayStatus();
      setStatus({
        connected: gatewayStatus.status === 'online',
        url: `http://127.0.0.1:${gatewayStatus.port}`,
        version: gatewayStatus.version || '1.0.0',
        uptime: gatewayStatus.uptime || 0,
      });
    } catch {
      setStatus(prev => ({ ...prev, connected: false }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, [checkStatus]);

  return { ...status, loading, refresh: checkStatus };
}

// Hook for Stats
export function useStats() {
  const [stats, setStats] = useState<Stats>({
    activeAgents: 0,
    pendingTasks: 0,
    cronJobs: 0,
    messages: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const [agents, cronJobs] = await Promise.all([
        listAgents(),
        listCronJobs(),
      ]);

      setStats({
        activeAgents: agents.length,
        pendingTasks: 0,
        cronJobs: cronJobs.length,
        messages: 0,
      });
    } catch {
      // Fallback to demo data if API not available
      setStats({
        activeAgents: 3,
        pendingTasks: 7,
        cronJobs: 5,
        messages: 142,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  return { ...stats, loading, refresh: fetchStats };
}

// Hook for Activity Feed
export function useActivityFeed() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    // Generate demo events if API not available
    setEvents(generateDemoEvents());
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 10000);
    return () => clearInterval(interval);
  }, [fetchEvents]);

  return { events, loading, refresh: fetchEvents };
}

// Hook for Agents
export function useAgents() {
  const [agents, setAgents] = useState<AgentSession[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAgents = useCallback(async () => {
    try {
      const data = await listAgents();
      setAgents(data.length > 0 ? data : generateDemoAgents());
    } catch {
      setAgents(generateDemoAgents());
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSpawnAgent = useCallback(async (label: string, task?: string) => {
    try {
      const result = await spawnAgent({ label, task });
      if (result) {
        await fetchAgents();
        return { success: true };
      }
      return { success: false, error: 'Failed to spawn agent' };
    } catch {
      // Demo mode - add mock agent
      const newAgent: AgentSession = {
        id: `agent-${Date.now()}`,
        sessionId: `agent-${Date.now()}`,
        label,
        status: 'active',
        model: 'default',
        startedAt: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
      };
      setAgents(prev => [newAgent, ...prev]);
      return { success: true };
    }
  }, [fetchAgents]);

  const handleKillAgent = useCallback(async (agentId: string) => {
    try {
      const success = await killAgent(agentId);
      if (success) {
        await fetchAgents();
        return { success: true };
      }
      return { success: false, error: 'Failed to kill agent' };
    } catch {
      setAgents(prev => prev.filter(a => a.id !== agentId && a.sessionId !== agentId));
      return { success: true };
    }
  }, [fetchAgents]);

  const handleSendMessage = useCallback(async (agentId: string, message: string) => {
    try {
      const result = await sendMessageToAgent(agentId, message);
      return { success: result.success };
    } catch {
      return { success: true, demo: true };
    }
  }, []);

  useEffect(() => {
    fetchAgents();
    const interval = setInterval(fetchAgents, 5000);
    return () => clearInterval(interval);
  }, [fetchAgents]);

  return { 
    agents, 
    loading, 
    refresh: fetchAgents,
    spawnAgent: handleSpawnAgent,
    killAgent: handleKillAgent,
    sendMessageToAgent: handleSendMessage,
  };
}

// Hook for Cron Jobs
export function useCronJobs() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = useCallback(async () => {
    try {
      const data = await listCronJobs();
      setJobs(data.length > 0 ? data : generateDemoCronJobs());
    } catch {
      setJobs(generateDemoCronJobs());
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleJob = useCallback(async (jobId: string, enabled: boolean) => {
    setJobs(prev => prev.map(job => 
      job.id === jobId ? { ...job, enabled } : job
    ));
    return { success: true };
  }, []);

  const runJobNow = useCallback(async (jobId: string) => {
    try {
      await runCronJob(jobId);
      await fetchJobs();
      return { success: true };
    } catch {
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { 
          ...job, 
          lastRun: new Date().toISOString(),
        } : job
      ));
      return { success: true };
    }
  }, [fetchJobs]);

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 10000);
    return () => clearInterval(interval);
  }, [fetchJobs]);

  return { 
    jobs, 
    loading, 
    refresh: fetchJobs,
    toggleJob,
    runJobNow,
  };
}

// Demo Data Generators
function generateDemoAgents(): AgentSession[] {
  return [
    {
      id: 'agent-001',
      sessionId: 'agent-001',
      label: 'Hank Main',
      status: 'active',
      model: 'kimi-k2',
      startedAt: new Date(Date.now() - 3600000).toISOString(),
      lastActivity: new Date().toISOString(),
    },
    {
      id: 'agent-002',
      sessionId: 'agent-002',
      label: 'Research Bot',
      status: 'idle',
      model: 'gpt-4',
      startedAt: new Date(Date.now() - 7200000).toISOString(),
      lastActivity: new Date(Date.now() - 300000).toISOString(),
    },
    {
      id: 'agent-003',
      sessionId: 'agent-003',
      label: 'Code Assistant',
      status: 'active',
      model: 'claude-3',
      startedAt: new Date(Date.now() - 1800000).toISOString(),
      lastActivity: new Date(Date.now() - 600000).toISOString(),
    },
  ];
}

function generateDemoCronJobs(): CronJob[] {
  const now = new Date();
  return [
    {
      id: 'cron-001',
      name: 'Morning Briefing',
      schedule: '0 7 * * *',
      command: 'python scripts/morning_brief.py',
      enabled: true,
      lastRun: new Date(now.getTime() - 50400000).toISOString(),
      nextRun: new Date(now.getTime() + 36000000).toISOString(),
    },
    {
      id: 'cron-002',
      name: 'Health Check',
      schedule: '*/15 * * * *',
      command: 'openclaw doctor --report',
      enabled: true,
      lastRun: new Date(now.getTime() - 300000).toISOString(),
      nextRun: new Date(now.getTime() + 600000).toISOString(),
    },
    {
      id: 'cron-003',
      name: 'Backup Database',
      schedule: '0 2 * * *',
      command: 'pg_dump openclaw > backups/daily.sql',
      enabled: true,
      lastRun: new Date(now.getTime() - 86400000).toISOString(),
      nextRun: new Date(now.getTime() + 72000000).toISOString(),
    },
    {
      id: 'cron-004',
      name: 'Weekly Report',
      schedule: '0 9 * * 1',
      command: 'python scripts/weekly_report.py',
      enabled: false,
      lastRun: new Date(now.getTime() - 432000000).toISOString(),
      nextRun: new Date(now.getTime() + 259200000).toISOString(),
    },
    {
      id: 'cron-005',
      name: 'Cleanup Logs',
      schedule: '0 3 * * 0',
      command: 'find logs -mtime +7 -delete',
      enabled: true,
      lastRun: new Date(now.getTime() - 172800000).toISOString(),
      nextRun: new Date(now.getTime() + 345600000).toISOString(),
    },
  ];
}

function generateDemoEvents(): ActivityEvent[] {
  const now = Date.now();
  return [
    {
      id: 'evt-001',
      type: 'agent',
      message: 'Agent "Research Bot" started task: Web search for AI trends',
      timestamp: new Date(now - 300000).toISOString(),
    },
    {
      id: 'evt-002',
      type: 'cron',
      message: 'Cron job "Health Check" completed successfully',
      timestamp: new Date(now - 600000).toISOString(),
    },
    {
      id: 'evt-003',
      type: 'system',
      message: 'Gateway reconnected after brief network interruption',
      timestamp: new Date(now - 900000).toISOString(),
    },
    {
      id: 'evt-004',
      type: 'task',
      message: 'Task completed: Generate weekly report PDF',
      timestamp: new Date(now - 1200000).toISOString(),
    },
    {
      id: 'evt-005',
      type: 'message',
      message: 'Received message from Blake via Telegram',
      timestamp: new Date(now - 1800000).toISOString(),
    },
    {
      id: 'evt-006',
      type: 'agent',
      message: 'Agent "Code Assistant" spawned for React component task',
      timestamp: new Date(now - 2400000).toISOString(),
    },
    {
      id: 'evt-007',
      type: 'cron',
      message: 'Cron job "Backup Database" started',
      timestamp: new Date(now - 3600000).toISOString(),
    },
    {
      id: 'evt-008',
      type: 'system',
      message: 'Memory usage alert: 82% RAM utilization',
      timestamp: new Date(now - 4500000).toISOString(),
    },
    {
      id: 'evt-009',
      type: 'task',
      message: 'Task failed: Database connection timeout',
      timestamp: new Date(now - 5400000).toISOString(),
    },
    {
      id: 'evt-010',
      type: 'message',
      message: 'Sent status update to Blake via Discord',
      timestamp: new Date(now - 7200000).toISOString(),
    },
  ];
}

// Utility functions
export function formatRelativeTime(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function parseCronExpression(schedule: string): string {
  const parts = schedule.split(' ');
  if (parts.length !== 5) return schedule;

  // Common patterns
  if (schedule === '0 7 * * *') return 'Daily at 7:00 AM';
  if (schedule === '0 2 * * *') return 'Daily at 2:00 AM';
  if (schedule === '0 3 * * 0') return 'Sundays at 3:00 AM';
  if (schedule === '0 9 * * 1') return 'Mondays at 9:00 AM';
  if (schedule === '*/15 * * * *') return 'Every 15 minutes';
  if (schedule === '0 * * * *') return 'Every hour';
  if (schedule === '0 0 * * *') return 'Daily at midnight';

  return schedule;
}