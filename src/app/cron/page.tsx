'use client';

import { 
  Clock, 
  Play,
  Pause,
  RefreshCw,
  Calendar,
  CheckCircle2,
  XCircle,
  Terminal,
  MoreHorizontal,
  Plus,
  Search,
  Filter,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { MainLayout } from '@/components/Layout';
import { 
  useCronJobs,
  formatRelativeTime,
  parseCronExpression
} from '@/hooks/useOpenClaw';
import { useState } from 'react';

// Status Badge Component
function StatusBadge({ status, enabled }: { status: string | null; enabled: boolean }) {
  if (!enabled) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-silver-500/10 text-silver-400 border border-silver-500/30">
        <Pause className="w-3 h-3" />
        Paused
      </span>
    );
  }

  if (status === 'success') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
        <CheckCircle2 className="w-3 h-3" />
        Success
      </span>
    );
  }

  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/30">
        <XCircle className="w-3 h-3" />
        Failed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/30">
      <Clock className="w-3 h-3" />
      Scheduled
    </span>
  );
}

// Toggle Switch Component
function ToggleSwitch({ 
  enabled, 
  onChange,
  loading = false
}: { 
  enabled: boolean; 
  onChange: (enabled: boolean) => void;
  loading?: boolean;
}) {
  return (
    <button
      onClick={() => !loading && onChange(!enabled)}
      disabled={loading}
      className={`relative w-11 h-6 rounded-full transition-colors ${
        enabled ? 'bg-emerald-500' : 'bg-silver-600'
      } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

// Cron Job Row Component
function CronJobRow({ 
  job, 
  onToggle, 
  onRun,
  expanded,
  onToggleExpand
}: { 
  job: any;
  onToggle: (id: string, enabled: boolean) => void;
  onRun: (id: string) => void;
  expanded: boolean;
  onToggleExpand: () => void;
}) {
  const [isRunning, setIsRunning] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    await onRun(job.id);
    setIsRunning(false);
  };

  const handleToggle = async (enabled: boolean) => {
    setIsToggling(true);
    await onToggle(job.id, enabled);
    setIsToggling(false);
  };

  return (
    <>
      <tr className="group hover:bg-silver-800/20 transition-colors">
        <td className="px-6 py-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={onToggleExpand}
              className="p-1 hover:bg-silver-700/30 rounded transition-colors"
            >
              {expanded ? (
                <ChevronUp className="w-4 h-4 text-silver-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-silver-500" />
              )}
            </button>
            <div>
              <p className="font-medium text-silver-200">{job.name}</p>
              <p className="text-xs text-silver-500 font-mono">{job.id}</p>
            </div>
          </div>
        </td>
        
        <td className="px-6 py-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-silver-500" />
            <div>
              <p className="text-sm text-silver-300">{parseCronExpression(job.schedule)}</p>
              <p className="text-xs text-silver-500 font-mono">{job.schedule}</p>
            </div>
          </div>
        </td>
        
        <td className="px-6 py-4">
          <StatusBadge status={job.lastStatus} enabled={job.enabled} />
        </td>
        
        <td className="px-6 py-4">
          <p className="text-sm text-silver-300">
            {job.lastRun ? formatRelativeTime(job.lastRun) : 'Never'}
          </p>
        </td>
        
        <td className="px-6 py-4">
          <p className="text-sm text-silver-300">
            {job.nextRun ? formatRelativeTime(job.nextRun) : '—'}
          </p>
        </td>
        
        <td className="px-6 py-4">
          <div className="flex items-center gap-3">
            <ToggleSwitch 
              enabled={job.enabled} 
              onChange={handleToggle}
              loading={isToggling}
            />
            
            <button
              onClick={handleRun}
              disabled={isRunning || !job.enabled}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-silver-700/20 hover:bg-silver-700/40 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-xs text-silver-300 transition-colors"
            >
              <Play className={`w-3.5 h-3.5 ${isRunning ? 'animate-pulse' : ''}`} />
              {isRunning ? 'Running...' : 'Run Now'}
            </button>
          </div>
        </td>
      </tr>
      
      {expanded && (
        <tr className="bg-silver-900/30">
          <td colSpan={6} className="px-6 py-4">
            <div className="pl-8">
              <div className="mb-3">
                <p className="text-xs text-silver-500 mb-1">Command</p>
                <code className="text-sm text-silver-300 font-mono bg-slate-800 px-3 py-2 rounded-lg block">
                  {job.command}
                </code>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-silver-500 mb-1">Created</p>
                  <p className="text-sm text-silver-300">—</p>
                </div>
                <div>
                  <p className="text-xs text-silver-500 mb-1">Timeout</p>
                  <p className="text-sm text-silver-300">5 minutes</p>
                </div>
                <div>
                  <p className="text-xs text-silver-500 mb-1">Retries</p>
                  <p className="text-sm text-silver-300">3 attempts</p>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// Main Cron Page
export default function CronPage() {
  const { jobs, loading, refresh, toggleJob, runJobNow } = useCronJobs();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [expandedJobs, setExpandedJobs] = useState<Set<string>>(new Set());

  const toggleExpand = (jobId: string) => {
    const newExpanded = new Set(expandedJobs);
    if (newExpanded.has(jobId)) {
      newExpanded.delete(jobId);
    } else {
      newExpanded.add(jobId);
    }
    setExpandedJobs(newExpanded);
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.command.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
                         (statusFilter === 'enabled' && job.enabled) ||
                         (statusFilter === 'disabled' && !job.enabled);
    return matchesSearch && matchesStatus;
  });

  const enabledCount = jobs.filter(j => j.enabled).length;
  const successCount = jobs.filter(j => j.lastStatus === 'success').length;

  return (
    <MainLayout>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold silver-gradient mb-1">Cron Jobs</h1>
          <p className="text-silver-500">Manage scheduled tasks and automation</p>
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
            className="px-4 py-2 silver-button rounded-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Job
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="silver-card rounded-lg p-4">
          <p className="text-sm text-silver-500 mb-1">Total Jobs</p>
          <p className="text-2xl font-bold text-silver-200">{jobs.length}</p>
        </div>
        <div className="silver-card rounded-lg p-4">
          <p className="text-sm text-silver-500 mb-1">Enabled</p>
          <p className="text-2xl font-bold text-emerald-400">{enabledCount}</p>
        </div>
        <div className="silver-card rounded-lg p-4">
          <p className="text-sm text-silver-500 mb-1">Disabled</p>
          <p className="text-2xl font-bold text-silver-400">{jobs.length - enabledCount}</p>
        </div>
        <div className="silver-card rounded-lg p-4">
          <p className="text-sm text-silver-500 mb-1">Last Success</p>
          <p className="text-2xl font-bold text-emerald-400">{successCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-500" />
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-silver-700/50 rounded-lg text-silver-200 placeholder:text-silver-600 focus:outline-none focus:border-silver-500"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-silver-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2 bg-slate-800 border border-silver-700/50 rounded-lg text-silver-200 focus:outline-none focus:border-silver-500"
          >
            <option value="all">All Jobs</option>
            <option value="enabled">Enabled</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="silver-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-silver-400 uppercase tracking-wider">Job</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-silver-400 uppercase tracking-wider">Schedule</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-silver-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-silver-400 uppercase tracking-wider">Last Run</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-silver-400 uppercase tracking-wider">Next Run</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-silver-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-silver-700/20">
              {loading && jobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <RefreshCw className="w-8 h-8 mx-auto mb-3 text-silver-500 animate-spin" />
                    <p className="text-silver-500">Loading cron jobs...</p>
                  </td>
                </tr>
              ) : filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Clock className="w-12 h-12 mx-auto mb-3 text-silver-600" />
                    <p className="text-silver-500">No cron jobs found</p>
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <CronJobRow
                    key={job.id}
                    job={job}
                    onToggle={toggleJob}
                    onRun={runJobNow}
                    expanded={expandedJobs.has(job.id)}
                    onToggleExpand={() => toggleExpand(job.id)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-silver-500">Success</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-silver-500">Failed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="text-silver-500">Scheduled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-silver-500" />
          <span className="text-silver-500">Paused</span>
        </div>
      </div>
    </MainLayout>
  );
}