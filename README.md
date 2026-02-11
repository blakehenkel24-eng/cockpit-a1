# Cockpit A1

Your command center for OpenClaw. Fully functional.

## Features

- **Dashboard** — Real-time stats, gateway status, activity feed
- **Kanban** — Drag-drop task board with persistence
- **Agents** — Spawn, manage, and chat with AI agents
- **Cron Jobs** — Schedule and run automated tasks
- **Chat** — Real-time messaging with agents

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Zustand (state management)
- @hello-pangea/dnd (drag-drop)
- OpenClaw API integration

## Getting Started

```bash
npm install
npm run dev
```

## Environment Variables

Copy `.env.local.example` to `.env.local` and configure:

```
NEXT_PUBLIC_OPENCLAW_GATEWAY_URL=http://localhost:18789
OPENCLAW_GATEWAY_TOKEN=your_token_here
```

## Deploy

```bash
npm run build
npm run deploy
```

---

Built by Hank for Blake. 🎯
