import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Agent {
  id: string
  name: string
  status: 'idle' | 'running' | 'completed' | 'error'
  task: string
  startedAt: string
  updatedAt: string
}

export interface CronJob {
  id: string
  name: string
  schedule: string
  enabled: boolean
  lastRun?: string
  nextRun?: string
  status?: 'success' | 'error' | 'running'
}

interface CockpitState {
  agents: Agent[]
  cronJobs: CronJob[]
  gatewayStatus: 'connected' | 'disconnected' | 'checking'
  
  setGatewayStatus: (status: CockpitState['gatewayStatus']) => void
  addAgent: (agent: Omit<Agent, 'id' | 'startedAt' | 'updatedAt'>) => void
  updateAgent: (id: string, updates: Partial<Agent>) => void
  removeAgent: (id: string) => void
  setCronJobs: (jobs: CronJob[]) => void
  toggleCronJob: (id: string) => void
}

export const useCockpitStore = create<CockpitState>()(
  persist(
    (set) => ({
      agents: [],
      cronJobs: [],
      gatewayStatus: 'checking',

      setGatewayStatus: (status) => set({ gatewayStatus: status }),

      addAgent: (agent) => {
        const newAgent: Agent = {
          ...agent,
          id: crypto.randomUUID(),
          startedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        set((state) => ({ agents: [...state.agents, newAgent] }))
      },

      updateAgent: (id, updates) => {
        set((state) => ({
          agents: state.agents.map((agent) =>
            agent.id === id
              ? { ...agent, ...updates, updatedAt: new Date().toISOString() }
              : agent
          ),
        }))
      },

      removeAgent: (id) => {
        set((state) => ({
          agents: state.agents.filter((agent) => agent.id !== id),
        }))
      },

      setCronJobs: (jobs) => set({ cronJobs: jobs }),

      toggleCronJob: (id) => {
        set((state) => ({
          cronJobs: state.cronJobs.map((job) =>
            job.id === id ? { ...job, enabled: !job.enabled } : job
          ),
        }))
      },
    }),
    {
      name: 'cockpit-storage',
    }
  )
)
