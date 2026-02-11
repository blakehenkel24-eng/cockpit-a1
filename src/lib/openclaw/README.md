# OpenClaw API Integration

This directory contains the OpenClaw API integration layer for Cockpit A1.

## Files

### Core API Client
- `src/lib/openclaw.ts` - Core API client with direct gateway communication

### React Hooks
- `src/lib/hooks/useOpenClaw.ts` - React hooks for OpenClaw integration:
  - `useGatewayStatus()` - Real-time gateway connection status
  - `useCronJobs()` - Fetch and manage cron jobs
  - `useAgents()` - Fetch active agents/sessions
  - `useAgentActions()` - Spawn, send messages, kill agents

### API Routes
- `src/app/api/openclaw/status/route.ts` - GET gateway status
- `src/app/api/openclaw/cron/route.ts` - GET list jobs, POST run job
- `src/app/api/openclaw/agents/route.ts` - GET list agents, POST spawn new
- `src/app/api/openclaw/agents/[id]/message/route.ts` - POST send message
- `src/app/api/openclaw/agents/[id]/kill/route.ts` - POST kill agent

## Configuration

Copy `.env.example` to `.env.local` and configure:

```bash
NEXT_PUBLIC_OPENCLAW_GATEWAY_URL=http://127.0.0.1:18789
OPENCLAW_GATEWAY_URL=http://127.0.0.1:18789
OPENCLAW_GATEWAY_TOKEN=your_token_here
```

Get your token from OpenClaw config:
```bash
openclaw config get gateway.auth.token
```

## Usage Examples

### Using React Hooks

```tsx
'use client';

import { useGatewayStatus, useCronJobs, useAgents, useAgentActions } from '@/lib/hooks/useOpenClaw';

export function Dashboard() {
  const { status, isOnline } = useGatewayStatus();
  const { jobs, runJob } = useCronJobs();
  const { agents } = useAgents();
  const { spawn, sendMessage, kill } = useAgentActions();

  const handleSpawn = async () => {
    const agent = await spawn({
      label: 'My Agent',
      model: 'kimi-coding/k2p5',
      systemPrompt: 'You are a helpful assistant',
    });
    console.log('Spawned:', agent);
  };

  const handleSendMessage = async (agentId: string) => {
    await sendMessage(agentId, 'Hello agent!');
  };

  return (
    <div>
      <p>Gateway: {isOnline ? 'Online' : 'Offline'}</p>
      <p>Agents: {agents.length}</p>
      <p>Cron Jobs: {jobs.length}</p>
    </div>
  );
}
```

### Using Direct API Client

```tsx
import openclaw from '@/lib/openclaw';

// Get gateway status
const status = await openclaw.getGatewayStatus();

// List cron jobs
const jobs = await openclaw.listCronJobs();

// Run a cron job
await openclaw.runCronJob('morning-train-briefing');

// List agents
const agents = await openclaw.listAgents();

// Spawn an agent
const agent = await openclaw.spawnAgent({
  label: 'Helper',
  systemPrompt: 'Help me with my tasks',
});

// Send a message
await openclaw.sendMessageToAgent(agent.sessionId, 'Do something for me');

// Kill an agent
await openclaw.killAgent(agent.sessionId);
```

## API Endpoints

All endpoints proxy to the OpenClaw gateway:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/openclaw/status` | GET | Gateway status |
| `/api/openclaw/cron` | GET | List cron jobs |
| `/api/openclaw/cron` | POST | Run a job by ID |
| `/api/openclaw/agents` | GET | List agents |
| `/api/openclaw/agents` | POST | Spawn new agent |
| `/api/openclaw/agents/[id]/message` | POST | Send message |
| `/api/openclaw/agents/[id]/kill` | POST | Kill agent |
