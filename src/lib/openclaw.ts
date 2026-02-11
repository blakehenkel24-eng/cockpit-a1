/**
 * OpenClaw API Client
 * Core integration layer for communicating with the OpenClaw Gateway via WebSocket RPC
 */

// Gateway configuration - read from environment variables
const GATEWAY_URL = typeof process !== 'undefined' 
  ? (process.env.NEXT_PUBLIC_OPENCLAW_GATEWAY_URL || 'ws://127.0.0.1:18789')
  : 'ws://127.0.0.1:18789';
const GATEWAY_TOKEN = typeof process !== 'undefined'
  ? (process.env.OPENCLAW_GATEWAY_TOKEN || '')
  : '';

// Types
export interface GatewayStatus {
  status: 'online' | 'offline' | 'error';
  port: number;
  mode: string;
  bind: string;
  version?: string;
  uptime?: number;
  reachable?: boolean;
}

export interface CronJob {
  id: string;
  name: string;
  schedule: string;
  command: string;
  enabled: boolean;
  lastRun?: string;
  nextRun?: string;
  description?: string;
}

export interface AgentSession {
  id: string;
  sessionId: string;
  label: string;
  status: 'active' | 'idle' | 'paused' | 'error' | 'complete' | 'bootstrapping';
  model: string;
  startedAt: string;
  lastActivity?: string;
  parentSession?: string;
  requesterChannel?: string;
  requesterSession?: string;
  kind?: string;
  tokens?: { used: number; max: number };
}

export interface AgentSpawnRequest {
  label?: string;
  model?: string;
  systemPrompt?: string;
  timeout?: number;
  task?: string;
}

export interface AgentSpawnResponse {
  sessionId: string;
  agentId: string;
  label: string;
  status: string;
}

export interface MessageRequest {
  message: string;
  asVoice?: boolean;
}

export interface MessageResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface CronRunResponse {
  success: boolean;
  jobId: string;
  executionId?: string;
  error?: string;
}

// RPC Client for WebSocket communication
class OpenClawRPCClient {
  private ws: WebSocket | null = null;
  private messageId = 0;
  private pendingRequests = new Map<number, { resolve: Function; reject: Function }>();
  private connected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectDelay = 1000;

  constructor(private url: string, private token: string) {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);
        
        this.ws.onopen = () => {
          this.connected = true;
          this.reconnectAttempts = 0;
          
          // Authenticate if token provided
          if (this.token) {
            this.send('auth', { token: this.token })
              .then(() => resolve())
              .catch(reject);
          } else {
            resolve();
          }
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.id && this.pendingRequests.has(data.id)) {
              const { resolve, reject } = this.pendingRequests.get(data.id)!;
              this.pendingRequests.delete(data.id);
              
              if (data.error) {
                reject(new Error(data.error));
              } else {
                resolve(data.result);
              }
            }
          } catch (e) {
            console.error('Failed to parse RPC message:', e);
          }
        };

        this.ws.onclose = () => {
          this.connected = false;
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => this.connect(), this.reconnectDelay * this.reconnectAttempts);
    }
  }

  async send(method: string, params?: any): Promise<any> {
    if (!this.connected || !this.ws) {
      await this.connect();
    }

    return new Promise((resolve, reject) => {
      const id = ++this.messageId;
      this.pendingRequests.set(id, { resolve, reject });

      const message = {
        jsonrpc: '2.0',
        id,
        method,
        params,
      };

      this.ws!.send(JSON.stringify(message));

      // Timeout after 30 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error('Request timeout'));
        }
      }, 30000);
    });
  }

  disconnect() {
    this.ws?.close();
    this.connected = false;
  }
}

// Since WebSocket may not be available in all contexts, provide HTTP fallback
async function fetchFromGateway<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const httpUrl = GATEWAY_URL.replace('ws://', 'http://').replace('wss://', 'https://');
  const url = `${httpUrl}${endpoint}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string> || {}),
  };

  if (GATEWAY_TOKEN) {
    headers['Authorization'] = `Bearer ${GATEWAY_TOKEN}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gateway error (${response.status}): ${error}`);
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json() as Promise<T>;
  }
  
  return {} as T;
}

/**
 * Get gateway status
 */
export async function getGatewayStatus(): Promise<GatewayStatus> {
  try {
    // Try to probe the gateway
    const response = await fetch(`${GATEWAY_URL.replace('ws://', 'http://')}/api/v1/status`, {
      signal: AbortSignal.timeout(5000),
    });
    
    if (response.ok) {
      const data = await response.json();
      return {
        status: 'online',
        port: 18789,
        mode: 'local',
        bind: 'loopback',
        ...data,
      };
    }
    
    throw new Error('Gateway returned non-OK status');
  } catch (error) {
    return {
      status: 'offline',
      port: 18789,
      mode: 'local',
      bind: 'loopback',
      reachable: false,
    };
  }
}

/**
 * List all cron jobs from OpenClaw config
 */
export async function listCronJobs(): Promise<CronJob[]> {
  // Read from config file since there's no direct API
  try {
    const response = await fetch('/api/openclaw/cron');
    if (!response.ok) throw new Error('Failed to fetch');
    return response.json();
  } catch {
    return [];
  }
}

/**
 * Run a cron job by ID
 */
export async function runCronJob(jobId: string): Promise<CronRunResponse> {
  try {
    const response = await fetch('/api/openclaw/cron', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId }),
    });
    return response.json();
  } catch (error) {
    return {
      success: false,
      jobId,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * List all active sessions/agents
 */
export async function listAgents(): Promise<AgentSession[]> {
  try {
    const response = await fetch('/api/openclaw/agents');
    if (!response.ok) throw new Error('Failed to fetch');
    return response.json();
  } catch {
    return [];
  }
}

/**
 * Get a specific agent/session by ID
 */
export async function getAgent(agentId: string): Promise<AgentSession | null> {
  try {
    const response = await fetch(`/api/openclaw/agents?id=${agentId}`);
    if (!response.ok) return null;
    const agents = await response.json();
    return agents.find((a: AgentSession) => a.id === agentId || a.sessionId === agentId) || null;
  } catch {
    return null;
  }
}

/**
 * Send a message to a session/agent
 */
export async function sendMessageToAgent(
  agentId: string,
  message: string,
  options?: { asVoice?: boolean }
): Promise<MessageResponse> {
  try {
    const response = await fetch(`/api/openclaw/agents/${agentId}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        asVoice: options?.asVoice ?? false,
      }),
    });
    return response.json();
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Spawn a new agent via OpenClaw CLI
 */
export async function spawnAgent(
  request: AgentSpawnRequest
): Promise<AgentSpawnResponse> {
  try {
    const response = await fetch('/api/openclaw/agents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    return response.json();
  } catch (error) {
    throw error;
  }
}

/**
 * Kill/terminate an agent
 */
export async function killAgent(agentId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/openclaw/agents/${agentId}/kill`, {
      method: 'POST',
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Check if gateway is reachable
 */
export async function isGatewayOnline(): Promise<boolean> {
  try {
    const status = await getGatewayStatus();
    return status.status === 'online';
  } catch {
    return false;
  }
}

export default {
  getGatewayStatus,
  listCronJobs,
  runCronJob,
  listAgents,
  getAgent,
  sendMessageToAgent,
  spawnAgent,
  killAgent,
  isGatewayOnline,
};
