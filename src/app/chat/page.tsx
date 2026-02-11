'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, Button, Input, Badge } from '@/components/ui'
import { Send, Bot, User, RefreshCw } from 'lucide-react'

interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: string
}

interface AgentSession {
  key: string
  label?: string
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sessions, setSessions] = useState<AgentSession[]>([])
  const [selectedSession, setSelectedSession] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/openclaw/agents')
      if (res.ok) {
        const data = await res.json()
        setSessions(data.sessions || [])
        if (data.sessions?.length && !selectedSession) {
          setSelectedSession(data.sessions[0].key)
        }
      }
    } catch (error) {
      console.error('Failed to fetch sessions:', error)
    }
  }

  useEffect(() => {
    fetchSessions()
  }, [])

  const handleSend = async () => {
    if (!input.trim() || !selectedSession) return

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      await fetch(`/api/openclaw/agents/${selectedSession}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input }),
      })

      // Add a placeholder response (in real implementation, you'd poll for response)
      setTimeout(() => {
        const agentMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'agent',
          content: 'Message sent to agent. Check the session logs for response.',
          timestamp: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, agentMessage])
        setIsLoading(false)
      }, 500)
    } catch (error) {
      console.error('Failed to send message:', error)
      setIsLoading(false)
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
          <Button variant="ghost" size="sm" onClick={fetchSessions}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 min-h-[calc(100vh-64px)] border-r border-cockpit-border bg-cockpit-card/30">
          <nav className="p-4 space-y-1">
            {[
              { name: 'Dashboard', href: '/' },
              { name: 'Kanban', href: '/kanban' },
              { name: 'Agents', href: '/agents' },
              { name: 'Cron Jobs', href: '/cron' },
              { name: 'Chat', href: '/chat', active: true },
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

        <main className="flex-1 flex flex-col h-[calc(100vh-64px)]">
          <div className="flex-1 flex">
            {/* Agent List */}
            <div className="w-64 border-r border-cockpit-border bg-cockpit-card/20">
              <div className="p-4 border-b border-cockpit-border">
                <h3 className="font-semibold text-cockpit-text">Agents</h3>
              </div>
              
              <div className="p-2">
                {sessions.length === 0 ? (
                  <p className="p-4 text-sm text-cockpit-text-muted text-center">
                    No active agents
                  </p>
                ) : (
                  sessions.map((session) => (
                    <button
                      key={session.key}
                      onClick={() => setSelectedSession(session.key)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                        selectedSession === session.key
                          ? 'bg-cockpit-accent/20 text-cockpit-accent'
                          : 'text-cockpit-text-muted hover:bg-cockpit-card'
                      }`}
                    >
                      <Bot className="w-5 h-5" />
                      <span className="text-sm truncate">{session.label || 'Unnamed'}</span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <Bot className="w-16 h-16 text-cockpit-text-muted mx-auto mb-4" />
                      <p className="text-cockpit-text-muted">Select an agent and start chatting</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 max-w-3xl mx-auto">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`flex items-start gap-3 max-w-[80%] ${
                            msg.role === 'user' ? 'flex-row-reverse' : ''
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              msg.role === 'user'
                                ? 'bg-cockpit-accent text-cockpit-bg'
                                : 'bg-gradient-to-br from-blue-500 to-purple-600'
                            }`}
                          >
                            {msg.role === 'user' ? (
                              <User className="w-4 h-4" />
                            ) : (
                              <Bot className="w-4 h-4" />
                            )}
                          </div>
                          
                          <div
                            className={`rounded-2xl px-4 py-2 ${
                              msg.role === 'user'
                                ? 'bg-cockpit-accent text-cockpit-bg'
                                : 'bg-cockpit-card border border-cockpit-border'
                            }`}
                          >
                            <p className="text-sm">{msg.content}</p>
                            <span className="text-xs opacity-50 mt-1">
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="border-t border-cockpit-border p-4">
                <div className="max-w-3xl mx-auto flex gap-2">
                  <Input
                    placeholder={selectedSession ? 'Type a message...' : 'Select an agent first...'}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    disabled={!selectedSession || isLoading}
                  />
                  <Button onClick={handleSend} disabled={!input.trim() || !selectedSession || isLoading}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
