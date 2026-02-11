'use client'

import { useState, useEffect } from 'react'
import { useCockpitStore } from '@/lib/cockpit-store'
import { Card, Button, Badge } from '@/components/ui'
import { Play, Clock, Calendar, RefreshCw } from 'lucide-react'

interface CronJobData {
  id: string
  name?: string
  schedule: {
    kind: string
    expr?: string
    everyMs?: number
  }
  enabled: boolean
  lastRun?: string
  nextRun?: string
}

export default function CronPage() {
  const { cronJobs, setCronJobs } = useCockpitStore()
  const [isLoading, setIsLoading] = useState(false)

  const fetchCronJobs = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/openclaw/cron')
      if (res.ok) {
        const data = await res.json()
        const formatted = (data.jobs || []).map((job: CronJobData) => ({
          id: job.id,
          name: job.name || `Job-${job.id.slice(-6)}`,
          schedule: job.schedule.kind === 'cron' 
            ? job.schedule.expr 
            : job.schedule.everyMs 
              ? `Every ${Math.round(job.schedule.everyMs / 1000 / 60)}m`
              : 'Unknown',
          enabled: job.enabled,
          lastRun: job.lastRun,
          nextRun: job.nextRun,
        }))
        setCronJobs(formatted)
      }
    } catch (error) {
      console.error('Failed to fetch cron jobs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCronJobs()
    const interval = setInterval(fetchCronJobs, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleRunNow = async (jobId: string) => {
    try {
      await fetch('/api/openclaw/cron', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      })
      fetchCronJobs()
    } catch (error) {
      console.error('Failed to run job:', error)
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
          <Button variant="ghost" size="sm" onClick={fetchCronJobs} disabled={isLoading}>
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
              { name: 'Agents', href: '/agents' },
              { name: 'Cron Jobs', href: '/cron', active: true },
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
                <h2 className="text-2xl font-bold text-cockpit-text">Cron Jobs</h2>
                <p className="text-cockpit-text-muted">Schedule and manage automated tasks</p>
              </div>
            </div>

            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-cockpit-border">
                    <tr>
                      <th className="text-left p-4 text-sm font-medium text-cockpit-text-muted">Name</th>
                      <th className="text-left p-4 text-sm font-medium text-cockpit-text-muted">Schedule</th>
                      <th className="text-left p-4 text-sm font-medium text-cockpit-text-muted">Status</th>
                      <th className="text-left p-4 text-sm font-medium text-cockpit-text-muted">Last Run</th>
                      <th className="text-right p-4 text-sm font-medium text-cockpit-text-muted">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cronJobs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center text-cockpit-text-muted">
                          <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>No cron jobs configured</p>
                          <p className="text-sm opacity-70 mt-1">Add jobs via OpenClaw config</p>
                        </td>
                      </tr>
                    ) : (
                      cronJobs.map((job) => (
                        <tr key={job.id} className="border-b border-cockpit-border/50 last:border-0">
                          <td className="p-4">
                            <span className="font-medium text-cockpit-text">{job.name}</span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2 text-cockpit-text-muted">
                              <Calendar className="w-4 h-4" />
                              <span>{job.schedule}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge variant={job.enabled ? 'success' : 'default'}>
                              {job.enabled ? 'Enabled' : 'Disabled'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <span className="text-cockpit-text-muted">
                              {job.lastRun 
                                ? new Date(job.lastRun).toLocaleString() 
                                : 'Never'}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRunNow(job.id)}
                              >
                                <Play className="w-4 h-4 mr-1" />
                                Run Now
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
