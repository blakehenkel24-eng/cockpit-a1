'use client';

import { useState, useEffect, useCallback } from 'react';

// Types
export interface Agent {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'busy' | 'idle';
  createdAt: string;
  lastActivity: string;
  tasksCompleted: number;
  channel: string;
}

export interface CronJob {
  id: string;
  name: string;
  schedule: string;
  command: string;
  enabled: boolean;
  lastRun: string | null;
  lastStatus: 'success' | 'failed' | null;
  nextRun: string | null;
}

export interface ActivityEvent {
  id: string;
  type: 'agent' | 'task' | 'cron' | 'system' | 'message';
  message: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

export interface GatewayStatus {
  connected: boolean;
  url: string;
  version: string;
  uptime: number;
}

export interface Stats {
  activeAgents: number;
  pendingTasks: number;
  cronJobs: number;
  messages: number;
}

// Hook for Gateway Connection Status
export function useGatewayStatus() {
  const [status, setStatus] = useState<GatewayStatus>({
    connected: false,
    url: 'http://127.0.0.1:18789',
    version: 'unknown',
    uptime: 0,
  });
  const [loading, setLoading] = useState(true);

  const checkStatus = useCallback(async () => {
    try {
      // Try to connect to OpenClaw gateway
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch('http://127.0.0.1:18789/status', {
        signal: controller.signal,
      }).catch(() => null);
      
      clearTimeout(timeoutId);

      if (response?.ok) {
        const data = await response.json();
        setStatus({
          connected: true,
          url: 'http://127.0.0.1:18789',
          version: data.version || '1.0.0',
          uptime: data.uptime || 0,
        });
      } else {
        setStatus(prev => ({ ...prev, connected: false }));
      }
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
      // Fetch from OpenClaw API
      const [agentsRes, cronRes] = await Promise.all([
        fetch('http://127.0.0.1:18789/agents').catch(() => null),
        fetch('http://127.0.0.1:18789/cron').catch(() => null),
      ]);

      const agents = agentsRes?.ok ? await agentsRes.json() : [];
      const cronJobs = cronRes?.ok ? await cronRes.json() : [];

      setStats({
        activeAgents: Array.isArray(agents) ? agents.length : 0,
        pendingTasks: 0, // Will be populated from tasks API
        cronJobs: Array.isArray(cronJobs) ? cronJobs.length : 0,
        messages: 0, // Will be populated from messages API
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
    try {
      // Try to fetch real events from OpenClaw
      const response = await fetch('http://127.0.0.1:18789/events').catch(() => null);
      
      if (response?.ok) {
        const data = await response.json();
        setEvents(Array.isArray(data) ? data.slice(0, 20) : []);
      } else {
        // Generate demo events if API not available
        setEvents(generateDemoEvents());
      }
    } catch {
      setEvents(generateDemoEvents());
    } finally {
      setLoading(false);
    }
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
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAgents = useCallback(async () => {
    try {
      const response = await fetch('http://127.0.0.1:18789/agents').catch(() => null);
      
      if (response?.ok) {
        const data = await response.json();
        setAgents(Array.isArray(data) ? data : []);
      } else {
        setAgents(generateDemoAgents());
      }
    } catch {
      setAgents(generateDemoAgents());
    } finally {
      setLoading(false);
    }
  }, []);

  const spawnAgent = useCallback(async (name: string, task?: string) => {
    try {
      const response = await fetch('http://127.0.0.1:18789/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, task }),
      });
      
      if (response.ok) {
        await fetchAgents();
        return { success: true };
      }
      return { success: false, error: 'Failed to spawn agent' };
    } catch (error) {
      // Demo mode - add mock agent
      const newAgent: Agent = {
        id: `agent-${Date.now()}`,
        name,
        status: 'online',
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
        tasksCompleted: 0,
        channel: 'webchat',
      };
      setAgents(prev => [newAgent, ...prev]);
      return { success: true };
    }
  }, [fetchAgents]);

  const killAgent = useCallback(async (agentId: string) => {
    try {
      const response = await fetch(`http://127.0.0.1:18789/agents/${agentId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        await fetchAgents();
        return { success: true };
      }
      return { success: false, error: 'Failed to kill agent' };
    } catch {
      // Demo mode - remove from local state
      setAgents(prev => prev.filter(a => a.id !== agentId));
      return { success: true };
    }
  }, [fetchAgents]);

  const sendMessageToAgent = useCallback(async (agentId: string, message: string) => {
    try {
      const response = await fetch(`http://127.0.0.1:18789/agents/${agentId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      
      return { success: response.ok };
    } catch {
      // Demo mode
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
    spawnAgent,
    killAgent,
    sendMessageToAgent,
  };
}

// Hook for Cron Jobs
export function useCronJobs() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = useCallback(async () => {
    try {
      const response = await fetch('http://127.0.0.1:18789/cron').catch(() => null);
      
      if (response?.ok) {
        const data = await response.json();
        setJobs(Array.isArray(data) ? data : []);
      } else {
        setJobs(generateDemoCronJobs());
      }
    } catch {
      setJobs(generateDemoCronJobs());
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleJob = useCallback(async (jobId: string, enabled: boolean) => {
    try {
      const response = await fetch(`http://127.0.0.1:18789/cron/${jobId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled }),
      });
      
      if (response.ok) {
        await fetchJobs();
        return { success: true };
      }
      return { success: false, error: 'Failed to toggle job' };
    } catch {
      // Demo mode - update local state
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, enabled } : job
      ));
      return { success: true };
    }
  }, [fetchJobs]);

  const runJobNow = useCallback(async (jobId: string) => {
    try {
      const response = await fetch(`http://127.0.0.1:18789/cron/${jobId}/run`, {
        method: 'POST',
      });
      
      if (response.ok) {
        await fetchJobs();
        return { success: true };
      }
      return { success: false, error: 'Failed to run job' };
    } catch {
      // Demo mode - update last run
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { 
          ...job, 
          lastRun: new Date().toISOString(),
          lastStatus: 'success'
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
function generateDemoAgents(): Agent[] {
  return [
    {
      id: 'agent-001',
      name: 'Hank Main',
      status: 'online',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      lastActivity: new Date().toISOString(),
      tasksCompleted: 42,
      channel: 'webchat',
    },
    {
      id: 'agent-002',
      name: 'Research Bot',
      status: 'busy',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      lastActivity: new Date(Date.now() - 300000).toISOString(),
      tasksCompleted: 18,
      channel: 'telegram',
    },
    {
      id: 'agent-003',
      name: 'Code Assistant',
      status: 'idle',
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      lastActivity: new Date(Date.now() - 600000).toISOString(),
      tasksCompleted: 7,
      channel: 'discord',
    },
  ];
}

function generateDemoCronJobs(): CronJob[] {
  return [
    {
      id: 'cron-001',
      name: 'Morning Briefing',
      schedule: '0 7 * * *',
      command: 'python scripts/morning_brief.py',
      enabled: true,
      lastRun: new Date(Date.now() - 50400000).toISOString(),
      lastStatus: 'success',
      nextRun: new Date(Date.now() + 36000000).toISOString(),
    },
    {
      id: 'cron-002',
      name: 'Health Check',
      schedule: '*/15 * * * *',
      command: 'openclaw doctor --report',
      enabled: true,
      lastRun: new Date(Date.now() - 300000).toISOString(),
      lastStatus: 'success',
      nextRun: new Date(Date.now() + 600000).toISOString(),
    },
    {
      id: 'cron-003',
      name: 'Backup Database',
      schedule: '0 2 * * *',
      command: 'pg_dump openclaw > backups/daily.sql',
      enabled: true,
      lastRun: new Date(Date.now() - 86400000).toISOString(),
      lastStatus: 'success',
      nextRun: new Date(Date.now() + 72000000).toISOString(),
    },
    {
      id: 'cron-004',
      name: 'Weekly Report',
      schedule: '0 9 * * 1',
      command: 'python scripts/weekly_report.py',
      enabled: false,
      lastRun: new Date(Date.now() - 432000000).toISOString(),
      lastStatus: 'failed',
      nextRun: new Date(Date.now() + 259200000).toISOString(),
    },
    {
      id: 'cron-005',
      name: 'Cleanup Logs',
      schedule: '0 3 * * 0',
      command: 'find logs -mtime +7 -delete',
      enabled: true,
      lastRun: new Date(Date.now() - 172800000).toISOString(),
      lastStatus: 'success',
      nextRun: new Date(Date.now() + 345600000).toISOString(),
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

  const [minute, hour, day, month, weekday] = parts;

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