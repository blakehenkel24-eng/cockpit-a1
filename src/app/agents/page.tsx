'use client';

import { 
  Bot, 
  Plus,
  Trash2,
  MessageSquare,
  RefreshCw,
  Activity,
  Clock,
  CheckCircle2,
  X,
  Send,
  MoreVertical,
  Terminal
} from 'lucide-react';
import { MainLayout } from '@/components/Layout';
import { 
  useAgents,
  formatRelativeTime 
} from '@/hooks/useOpenClaw';
import { useState } from 'react';

// Status Badge Component
function StatusBadge({ status }: { status: string }) {
  const configs = {
    online: { 
      class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      dot: 'status-online',
      label: 'Online'
    },
    offline: { 
      class: 'bg-silver-500/10 text-silver-400 border-silver-500/30',
      dot: 'status-offline',
      label: 'Offline'
    },
    busy: { 
      class: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      dot: 'status-busy',
      label: 'Busy'
    },
    idle: { 
      class: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      dot: 'bg-blue-400',
      label: 'Idle'
    },
  };

  const config = configs[status as keyof typeof configs] || configs.offline;

  return (
    <span className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium border ${config.class}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

// Agent Card Component
function AgentCard({ 
  agent, 
  onKill, 
  onMessage 
}: { 
  agent: any;
  onKill: (id: string) => void;
  onMessage: (agent: any) => void;
}) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="silver-card rounded-xl p-5 group hover:border-silver-500/30 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-silver-600/30 to-silver-800/30 flex items-center justify-center border border-silver-600/30">
            <Bot className="w-5 h-5 text-silver-300" />
          </div>
          <div>
            <h3 className="font-semibold text-silver-200">{agent.name}</h3>
            <p className="text-xs text-silver-500">{agent.id}</p>
          </div>
        </div>
        <div className="relative">
          <button 
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-silver-800/50 rounded-lg transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-silver-400" />
          </button>
          
          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 silver-card rounded-lg shadow-xl z-10">
              <button
                onClick={() => {
                  onMessage(agent);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-silver-300 hover:bg-silver-800/50 first:rounded-t-lg"
              >
                <MessageSquare className="w-4 h-4" /> Send Message
              </button>
              <button
                onClick={() => {
                  onKill(agent.id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-950/30 last:rounded-b-lg"
              >
                <Trash2 className="w-4 h-4" /> Kill Agent
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-silver-500">Status</span>
          <StatusBadge status={agent.status} />
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-silver-500">Channel</span>
          <span className="text-sm text-silver-300 capitalize">{agent.channel}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-silver-500">Tasks</span>
          <span className="text-sm text-silver-300">{agent.tasksCompleted}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-silver-500">Last Activity</span>
          <span className="text-sm text-silver-300">{formatRelativeTime(agent.lastActivity)}</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-silver-700/20 flex gap-2">
        <button
          onClick={() => onMessage(agent)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-silver-700/20 hover:bg-silver-700/40 rounded-lg text-sm text-silver-300 transition-colors"
        >
          <MessageSquare className="w-4 h-4" /> Message
        </button>
        <button
          onClick={() => onKill(agent.id)}
          className="flex items-center justify-center gap-2 px-3 py-2 bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 rounded-lg text-sm text-red-400 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// Spawn Agent Modal
function SpawnAgentModal({ 
  isOpen, 
  onClose, 
  onSpawn 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSpawn: (name: string, task?: string) => void;
}) {
  const [name, setName] = useState('');
  const [task, setTask] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSpawn(name, task || undefined);
      setName('');
      setTask('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="silver-card rounded-xl p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold silver-gradient">Spawn New Agent</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-silver-800/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-silver-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-silver-400 mb-2">Agent Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Research Assistant"
              required
              className="w-full px-4 py-2 bg-slate-800 border border-silver-700/50 rounded-lg text-silver-200 placeholder:text-silver-600 focus:outline-none focus:border-silver-500"
            />
          </div>

          <div>
            <label className="block text-sm text-silver-400 mb-2">Initial Task (optional)</label>
            <textarea
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="Describe what this agent should do..."
              rows={3}
              className="w-full px-4 py-2 bg-slate-800 border border-silver-700/50 rounded-lg text-silver-200 placeholder:text-silver-600 focus:outline-none focus:border-silver-500 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-silver-700/50 rounded-lg text-silver-400 hover:bg-silver-800/50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 silver-button rounded-lg flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Spawn Agent
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Message Agent Modal
function MessageAgentModal({ 
  isOpen, 
  onClose, 
  agent, 
  onSend 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  agent: any;
  onSend: (message: string) => void;
}) {
  const [message, setMessage] = useState('');

  if (!isOpen || !agent) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSend(message);
      setMessage('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="silver-card rounded-xl p-6 max-w-lg w-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-silver-600/30 to-silver-800/30 flex items-center justify-center border border-silver-600/30">
              <MessageSquare className="w-5 h-5 text-silver-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold silver-gradient">Send Message</h2>
              <p className="text-sm text-silver-500">To: {agent.name}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-silver-800/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-silver-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-silver-400 mb-2">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              rows={4}
              autoFocus
              className="w-full px-4 py-3 bg-slate-800 border border-silver-700/50 rounded-lg text-silver-200 placeholder:text-silver-600 focus:outline-none focus:border-silver-500 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-silver-700/50 rounded-lg text-silver-400 hover:bg-silver-800/50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!message.trim()}
              className="flex-1 px-4 py-2 silver-button rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" /> Send Message
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Main Agents Page
export default function AgentsPage() {
  const { agents, loading, refresh, spawnAgent, killAgent, sendMessageToAgent } = useAgents();
  const [showSpawnModal, setShowSpawnModal] = useState(false);
  const [messageAgent, setMessageAgent] = useState<any>(null);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');

  const handleSpawn = async (name: string, task?: string) => {
    await spawnAgent(name, task);
  };

  const handleKill = async (id: string) => {
    if (confirm('Are you sure you want to kill this agent?')) {
      await killAgent(id);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (messageAgent) {
      await sendMessageToAgent(messageAgent.id, message);
    }
  };

  const filteredAgents = agents.filter(agent => {
    if (filter === 'online') return agent.status === 'online' || agent.status === 'busy' || agent.status === 'idle';
    if (filter === 'offline') return agent.status === 'offline';
    return true;
  });

  const onlineCount = agents.filter(a => a.status !== 'offline').length;

  return (
    <MainLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold silver-gradient mb-1">Agents</h1>
          <p className="text-silver-500">Manage your active agent sessions</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => refresh()}
            className="p-2 silver-card rounded-lg hover:border-silver-500/50 transition-all"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 text-silver-400 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={() => setShowSpawnModal(true)}
            className="px-4 py-2 silver-button rounded-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Spawn Agent
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="silver-card rounded-lg p-4">
          <p className="text-sm text-silver-500 mb-1">Total Agents</p>
          <p className="text-2xl font-bold text-silver-200">{agents.length}</p>
        </div>
        <div className="silver-card rounded-lg p-4">
          <p className="text-sm text-silver-500 mb-1">Online</p>
          <p className="text-2xl font-bold text-emerald-400">{onlineCount}</p>
        </div>
        <div className="silver-card rounded-lg p-4">
          <p className="text-sm text-silver-500 mb-1">Tasks Completed</p>
          <p className="text-2xl font-bold text-silver-200">{agents.reduce((acc, a) => acc + a.tasksCompleted, 0)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6">
        {(['all', 'online', 'offline'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-silver-700/40 text-silver-200 border border-silver-600/50'
                : 'text-silver-500 hover:text-silver-300 hover:bg-silver-800/30'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Agents Grid */}
      {loading && agents.length === 0 ? (
        <div className="silver-card rounded-xl p-12 text-center">
          <RefreshCw className="w-8 h-8 mx-auto mb-3 text-silver-500 animate-spin" />
          <p className="text-silver-500">Loading agents...</p>
        </div>
      ) : filteredAgents.length === 0 ? (
        <div className="silver-card rounded-xl p-12 text-center">
          <Bot className="w-12 h-12 mx-auto mb-3 text-silver-600" />
          <p className="text-silver-500 mb-4">No agents found</p>
          <button
            onClick={() => setShowSpawnModal(true)}
            className="px-4 py-2 silver-button rounded-lg inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Spawn Your First Agent
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onKill={handleKill}
              onMessage={setMessageAgent}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <SpawnAgentModal
        isOpen={showSpawnModal}
        onClose={() => setShowSpawnModal(false)}
        onSpawn={handleSpawn}
      />

      <MessageAgentModal
        isOpen={!!messageAgent}
        onClose={() => setMessageAgent(null)}
        agent={messageAgent}
        onSend={handleSendMessage}
      />
    </MainLayout>
  );
}