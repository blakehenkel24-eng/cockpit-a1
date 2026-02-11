'use client'

import { useEffect } from 'react'
import { useCockpitStore } from '@/lib/cockpit-store'
import { useKanbanStore } from '@/lib/kanban-store'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { Activity, Bot, Calendar, CheckCircle, Plus, RefreshCw } from 'lucide-react'
import Link from 'next/link'

export default function Dashboard() {
  const { gatewayStatus, setGatewayStatus, agents, cronJobs } = useCockpitStore()
  const { tasks: tasksRecord } = useKanbanStore()
  
  // Convert tasks from Record to Array
  const tasks = Object.values(tasksRecord)

  const todoTasks = tasks.filter((t) => t.status === 'todo')
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress')
  const doneTasks = tasks.filter((t) => t.status === 'done')
  const activeAgents = agents.filter((a) => a.status === 'running')

  useEffect(() => {
    checkGatewayStatus()
    const interval = setInterval(checkGatewayStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const checkGatewayStatus = async () => {
    try {
      const res = await fetch('/api/openclaw/status')
      setGatewayStatus(res.ok ? 'connected' : 'disconnected')
    } catch {
      setGatewayStatus('disconnected')
    }
  }

  const stats = [
    {
      title: 'Active Agents',
      value: activeAgents.length,
      icon: Bot,
      color: 'text-blue-400',
      href: '/agents',
    },
    {
      title: 'In Progress',
      value: inProgressTasks.length,
      icon: Activity,
      color: 'text-yellow-400',
      href: '/kanban',
    },
    {
      title: 'Pending Tasks',
      value: todoTasks.length,
      icon: CheckCircle,
      color: 'text-cockpit-accent',
      href: '/kanban',
    },
    {
      title: 'Cron Jobs',
      value: cronJobs.length,
      icon: Calendar,
      color: 'text-green-400',
      href: '/cron',
    },
  ]

  return (
    <div className="min-h-screen bg-cockpit-bg">
      <header className="border-b border-cockpit-border bg-cockpit-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-silver-gradient flex items-center justify-center">
              <span className="text-cockpit-bg font-bold text-sm">C</span>
            </div>
            <h1 className="text-xl font-bold text-cockpit-text">Cockpit A1</h1>
            <Badge
              variant={gatewayStatus === 'connected' ? 'success' : 'danger'}
              className="ml-2"
            >
              {gatewayStatus === 'connected' ? 'Online' : 'Offline'}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={checkGatewayStatus}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 min-h-[calc(100vh-64px)] border-r border-cockpit-border bg-cockpit-card/30">
          <nav className="p-4 space-y-1">
            {[
              { name: 'Dashboard', href: '/', active: true },
              { name: 'Kanban', href: '/kanban' },
              { name: 'Agents', href: '/agents' },
              { name: 'Cron Jobs', href: '/cron' },
              { name: 'Chat', href: '/chat' },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-cockpit-accent/20 text-cockpit-accent'
                    : 'text-cockpit-text-muted hover:text-cockpit-text hover:bg-cockpit-card'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="max-w-6xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-cockpit-text">Dashboard</h2>
                <p className="text-cockpit-text-muted">Your command center overview</p>
              </div>
              <Link href="/kanban">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Task
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map((stat) => (
                <Link key={stat.title} href={stat.href}>
                  <Card className="hover:border-cockpit-accent/30 transition-colors cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-cockpit-text-muted">{stat.title}</p>
                          <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                        </div>
                        <stat.icon className={`w-8 h-8 ${stat.color} opacity-80`} />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {tasks.length === 0 ? (
                  <p className="text-cockpit-text-muted text-center py-8">
                    No activity yet. Create your first task in the Kanban board.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {tasks
                      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                      .slice(0, 5)
                      .map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-cockpit-bg/50"
                        >
                          <div className="flex items-center gap-3">
                            <Badge
                              variant={
                                task.priority === 'high'
                                  ? 'danger'
                                  : task.priority === 'medium'
                                  ? 'warning'
                                  : 'info'
                              }
                            >
                              {task.priority}
                            </Badge>
                            <span className="text-cockpit-text">{task.title}</span>
                          </div>
                          <span className="text-xs text-cockpit-text-muted">
                            {new Date(task.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
