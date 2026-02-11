'use client'

import { useState, useEffect } from 'react'
import { useCockpitStore } from '@/lib/cockpit-store'
import { Card, Button, Badge, Input } from '@/components/ui'
import { Play, Send, Plus, RefreshCw, Bot } from 'lucide-react'

interface AgentSession {
  key: string
  label?: string
  kind: string
  updatedAt: number
  model: string
}

export default function AgentsPage() {
  const { addAgent } = useCockpitStore()
  const [sessions, setSessions] = useState<AgentSession[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [newAgentName, setNewAgentName] = useState('')
  const [newAgentTask, setNewAgentTask] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const fetchSessions = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/openclaw/agents')
      if (res.ok) {
        const data = await res.json()
        setSessions(data.sessions || [])
      }
    } catch (error) {
      console.error('Failed to fetch sessions:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSessions()
    const interval = setInterval(fetchSessions, 10000)
    return () => clearInterval(interval)
  }, [])

  const handleSpawnAgent = async () => {
    if (!newAgentTask.trim()) return

    try {
      const res = await fetch('/api/openclaw/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: newAgentName || `Agent-${Date.now()}`,
          task: newAgentTask,
        }),
      })

      if (res.ok) {
        addAgent({
          name: newAgentName || `Agent-${Date.now()}`,
          status: 'running',
          task: newAgentTask,
        })
        setNewAgentName('')
        setNewAgentTask('')
        setIsAdding(false)
        fetchSessions()
      }
    } catch (error) {
      console.error('Failed to spawn agent:', error)
    }
  }

  const handleSendMessage = async (sessionKey: string) => {
    if (!message.trim()) return

    try {
      await fetch(`/api/openclaw/agents/${encodeURIComponent(sessionKey)}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      setMessage('')
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  return (
    <div className="min-h-screen bg-cockpit-bg">
      <header className="border-b border-cockpit-border bg-cockpit-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-silver-gradient flex items-center justify-center">
              <span className="text-cockpit-bg font-bold text-sm">C</span>
            </div>
            <h1 className="text-xl font-bold text-cockpit-text">Cockpit A1</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={fetchSessions} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 min-h-[calc(100vh-64px)] border-r border-cockpit-border bg-cockpit-card/30">
          <nav className="p-4 space-y-1">
            {[
              { name: 'Dashboard', href: '/' },
              { name: 'Kanban', href: '/kanban' },
              { name: 'Agents', href: '/agents', active: true },
              { name: 'Cron Jobs', href: '/cron' },
              { name: 'Chat', href: '/chat' },
            ].map((item) => (
              <a
                key={item.name}
                href={item.href}
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-cockpit-accent/20 text-cockpit-accent'
                    : 'text-cockpit-text-muted hover:text-cockpit-text hover:bg-cockpit-card'
                }`}
              >
                {item.name}
              </a>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-cockpit-text">Agents</h2>
                <p className="text-cockpit-text-muted">Manage your AI agents and sessions</p>
              </div>
              <Button onClick={() => setIsAdding(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Spawn Agent
              </Button>
            </div>

            {isAdding && (
              <Card className="mb-6">
                <div className="p-4 space-y-4">
                  <h3 className="font-semibold text-cockpit-text">Spawn New Agent</h3>
                  
                  <Input
                    placeholder="Agent name (optional)..."
                    value={newAgentName}
                    onChange={(e) => setNewAgentName(e.target.value)}
                  />
                  
                  <textarea
                    placeholder="Task description..."
                    value={newAgentTask}
                    onChange={(e) => setNewAgentTask(e.target.value)}
                    className="w-full rounded-lg border border-cockpit-border bg-cockpit-card px-3 py-2 text-sm text-cockpit-text placeholder:text-cockpit-text-muted focus:outline-none focus:border-cockpit-accent/50 min-h-[100px] resize-none"
                  />
                  
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => setIsAdding(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSpawnAgent} disabled={!newAgentTask.trim()}>
                      <Play className="w-4 h-4 mr-2" />
                      Spawn
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {sessions.length === 0 ? (
                <Card className="col-span-full">
                  <div className="p-12 text-center">
                    <Bot className="w-12 h-12 text-cockpit-text-muted mx-auto mb-4" />
                    <p className="text-cockpit-text-muted">No active agents</p>
                    <p className="text-sm text-cockpit-text-muted/70 mt-1">
                      Spawn a new agent to get started
                    </p>
                  </div>
                </Card>
              ) : (
                sessions.map((session) => (
                  <Card key={session.key} className="overflow-hidden">
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <Bot className="w-5 h-5 text-white" />
                          </div>
                          
                          <div>
                            <h3 className="font-semibold text-cockpit-text">
                              {session.label || 'Unnamed Agent'}
                            </h3>
                            <p className="text-xs text-cockpit-text-muted">
                              {session.model} · {new Date(session.updatedAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>

                        <Badge variant="success">Active</Badge>
                      </div>

                      {selectedAgent === session.key && (
                        <div className="mt-4 pt-4 border-t border-cockpit-border">
                          <div className="flex gap-2">
                            <Input
                              placeholder="Send a message..."
                              value={message}
                              onChange={(e) => setMessage(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSendMessage(session.key)
                              }}
                            />
                            <Button onClick={() => handleSendMessage(session.key)}>
                              <Send className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2 mt-4">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedAgent(selectedAgent === session.key ? null : session.key)}
                        >
                          <Send className="w-4 h-4 mr-2" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
