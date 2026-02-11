'use client';

import { 
  Bot, 
  Clock, 
  MessageSquare, 
  Calendar,
  Zap,
  Plus,
  RefreshCw,
  Activity,
  Terminal,
  Play,
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react';
import { MainLayout } from '@/components/Layout';
import { 
  useStats, 
  useActivityFeed, 
  useGatewayStatus,
  formatRelativeTime 
} from '@/hooks/useOpenClaw';
import { useState } from 'react';
import Link from 'next/link';

// Stats Card Component
function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend,
  color = 'silver'
}: { 
  title: string; 
  value: number; 
  icon: React.ElementType;
  trend?: string;
  color?: 'silver' | 'blue' | 'green' | 'amber';
}) {
  const colorClasses = {
    silver: 'from-silver-700/30 to-silver-800/20 border-silver-600/30',
    blue: 'from-blue-700/30 to-blue-800/20 border-blue-600/30',
    green: 'from-emerald-700/30 to-emerald-800/20 border-emerald-600/30',
    amber: 'from-amber-700/30 to-amber-800/20 border-amber-600/30',
  };

  return (
    <div className={`silver-card rounded-xl p-6 bg-gradient-to-br ${colorClasses[color]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-silver-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-silver-200">{value.toLocaleString()}</p>
          {trend && (
            <p className="text-xs text-silver-500 mt-2">{trend}</p>
          )}
        </div>
        <div className="p-3 rounded-lg bg-silver-800/30 border border-silver-700/30">
          <Icon className="w-5 h-5 text-silver-300" />
        </div>
      </div>
    </div>
  );
}

// Activity Icon Component
function ActivityIcon({ type }: { type: string }) {
  const icons = {
    agent: Bot,
    task: CheckCircle2,
    cron: Clock,
    system: Activity,
    message: MessageSquare,
  };
  
  const colors = {
    agent: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    task: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    cron: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    system: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
    message: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
  };

  const Icon = icons[type as keyof typeof icons] || Info;
  const colorClass = colors[type as keyof typeof colors] || colors.system;

  return (
    <div className={`p-2 rounded-lg border ${colorClass}`}>
      <Icon className="w-4 h-4" />
    </div>
  );
}

// Quick Action Button
function QuickAction({ 
  icon: Icon, 
  label, 
  description,
  onClick,
  href
}: { 
  icon: React.ElementType; 
  label: string; 
  description: string;
  onClick?: () => void;
  href?: string;
}) {
  const content = (
    <>
      <div className="p-3 rounded-lg bg-silver-700/30 mb-3">
        <Icon className="w-5 h-5 text-silver-300" />
      </div>
      <h3 className="font-medium text-silver-200 mb-1">{label}</h3>
      <p className="text-sm text-silver-500">{description}</p>
    </>
  );

  const className = "silver-card rounded-xl p-5 text-left hover:border-silver-500/50 transition-all duration-200 hover:translate-y-[-2px] cursor-pointer group";

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={className}>
      {content}
    </button>
  );
}

// Main Dashboard Component
export default function DashboardPage() {
  const stats = useStats();
  const activity = useActivityFeed();
  const gateway = useGatewayStatus();
  const [showSpawnModal, setShowSpawnModal] = useState(false);
  const [agentName, setAgentName] = useState('');

  return (
    <MainLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold silver-gradient mb-1">Dashboard</h1>
          <p className="text-silver-500">Monitor and control your OpenClaw system</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => window.location.reload()}
            className="p-2 silver-card rounded-lg hover:border-silver-500/50 transition-all"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4 text-silver-400" />
          </button>
        </div>
      </div>

      {/* Gateway Status Banner */}
      <div className={`mb-8 p-4 rounded-xl border ${
        gateway.connected 
          ? 'bg-emerald-950/30 border-emerald-700/50' 
          : 'bg-red-950/30 border-red-700/50'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full animate-pulse ${
            gateway.connected ? 'status-online' : 'status-offline'
          }`} />
          <div className="flex-1">
            <p className={`font-medium ${
              gateway.connected ? 'text-emerald-400' : 'text-red-400'
            }`}>
              Gateway {gateway.connected ? 'Connected' : 'Disconnected'}
            </p>
            <p className="text-sm text-silver-500">
              {gateway.connected 
                ? `Connected to ${gateway.url} • Version ${gateway.version}`
                : 'Cannot connect to OpenClaw gateway. Check if the service is running.'
              }
            </p>
          </div>
          {!gateway.connected && (
            <button 
              onClick={() => gateway.refresh()}
              className="px-4 py-2 silver-button rounded-lg text-sm"
            >
              Retry
            </button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard 
          title="Active Agents" 
          value={stats.activeAgents} 
          icon={Bot}
          trend="3 online now"
          color="blue"
        />
        <StatCard 
          title="Pending Tasks" 
          value={stats.pendingTasks} 
          icon={Clock}
          trend="7 in queue"
          color="amber"
        />
        <StatCard 
          title="Cron Jobs" 
          value={stats.cronJobs} 
          icon={Calendar}
          trend="4 active, 1 paused"
          color="green"
        />
        <StatCard 
          title="Messages" 
          value={stats.messages} 
          icon={MessageSquare}
          trend="142 total processed"
          color="silver"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Feed */}
        <div className="lg:col-span-2 silver-card rounded-xl overflow-hidden">
          <div className="p-5 border-b border-silver-700/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-silver-400" />
              <h2 className="font-semibold text-silver-200">Recent Activity</h2>
            </div>
            <button 
              onClick={() => activity.refresh()}
              className="p-2 hover:bg-silver-800/50 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 text-silver-400 ${activity.loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="divide-y divide-silver-700/20">
            {activity.events.length === 0 ? (
              <div className="p-8 text-center text-silver-500">
                <Activity className="w-8 h-8 mx-auto mb-3 opacity-50" />
                <p>No recent activity</p>
              </div>
            ) : (
              activity.events.map((event) => (
                <div key={event.id} className="p-4 hover:bg-silver-800/20 transition-colors">
                  <div className="flex items-start gap-4">
                    <ActivityIcon type={event.type} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-silver-300 mb-1">{event.message}</p>
                      <p className="text-xs text-silver-500">
                        {formatRelativeTime(event.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <div className="silver-card rounded-xl overflow-hidden">
            <div className="p-5 border-b border-silver-700/30">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-silver-400" />
                <h2 className="font-semibold text-silver-200">Quick Actions</h2>
              </div>
            </div>
            
            <div className="p-5 space-y-3">
              <QuickAction
                icon={Plus}
                label="Spawn Agent"
                description="Create a new agent session"
                onClick={() => setShowSpawnModal(true)}
              />
              <QuickAction
                icon={Terminal}
                label="Create Task"
                description="Add a task to the queue"
                href="#"
              />
              <QuickAction
                icon={Play}
                label="Run Cron Job"
                description="Execute a scheduled job now"
                href="/cron"
              />
              <QuickAction
                icon={Activity}
                label="View Logs"
                description="Check system logs"
                href="#"
              />
            </div>
          </div>

          {/* System Health Mini-Card */}
          <div className="mt-4 silver-card rounded-xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-silver-400" />
              <h2 className="font-semibold text-silver-200">System Health</h2>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-silver-400">CPU Usage</span>
                <span className="text-sm font-medium text-emerald-400">23%</span>
              </div>
              <div className="h-1.5 bg-silver-800 rounded-full overflow-hidden">
                <div className="h-full w-[23%] bg-emerald-400 rounded-full" />
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-silver-400">Memory</span>
                <span className="text-sm font-medium text-amber-400">67%</span>
              </div>
              <div className="h-1.5 bg-silver-800 rounded-full overflow-hidden">
                <div className="h-full w-[67%] bg-amber-400 rounded-full" />
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-silver-400">Disk</span>
                <span className="text-sm font-medium text-emerald-400">45%</span>
              </div>
              <div className="h-1.5 bg-silver-800 rounded-full overflow-hidden">
                <div className="h-full w-[45%] bg-emerald-400 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Spawn Agent Modal */}
      {showSpawnModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="silver-card rounded-xl p-6 max-w-md w-full">
            <h2 className="text-xl font-bold silver-gradient mb-4">Spawn New Agent</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-silver-400 mb-2">Agent Name</label>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  placeholder="e.g., Research Assistant"
                  className="w-full px-4 py-2 bg-slate-800 border border-silver-700/50 rounded-lg text-silver-200 placeholder:text-silver-600 focus:outline-none focus:border-silver-500"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSpawnModal(false)}
                  className="flex-1 px-4 py-2 border border-silver-700/50 rounded-lg text-silver-400 hover:bg-silver-800/50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (agentName.trim()) {
                      setShowSpawnModal(false);
                      setAgentName('');
                      // Spawn logic would go here
                    }
                  }}
                  className="flex-1 px-4 py-2 silver-button rounded-lg"
                >
                  Spawn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}