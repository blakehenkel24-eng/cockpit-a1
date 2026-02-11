'use client';

import { useState } from 'react';
import { Priority, ColumnId, useKanbanStore } from '@/lib/kanban-store';
import { X, Plus, AlertCircle, AlertTriangle, Info } from 'lucide-react';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultColumnId?: ColumnId;
}

const priorityConfig: Record<Priority, { label: string; className: string; icon: React.ReactNode }> = {
  low: {
    label: 'Low',
    className: 'priority-low',
    icon: <Info className="w-4 h-4" />,
  },
  medium: {
    label: 'Medium',
    className: 'priority-medium',
    icon: <AlertCircle className="w-4 h-4" />,
  },
  high: {
    label: 'High',
    className: 'priority-high',
    icon: <AlertTriangle className="w-4 h-4" />,
  },
};

export default function AddTaskModal({ isOpen, onClose, defaultColumnId = 'todo' }: AddTaskModalProps) {
  const { addTask } = useKanbanStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [columnId, setColumnId] = useState<ColumnId>(defaultColumnId);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      addTask(title.trim(), description.trim(), priority, columnId);
      setTitle('');
      setDescription('');
      setPriority('medium');
      onClose();
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md silver-surface silver-border rounded-2xl shadow-2xl animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">Add New Task</h2>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <label htmlFor="title" className="block text-sm font-medium text-slate-300">
              Title *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600/50 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cosmic-blue/50 focus:ring-2 focus:ring-cosmic-blue/20 transition-all"
              placeholder="What needs to be done?"
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="block text-sm font-medium text-slate-300">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600/50 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cosmic-blue/50 focus:ring-2 focus:ring-cosmic-blue/20 transition-all resize-none"
              placeholder="Add details about this task..."
            />
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Priority</label>
            <div className="flex gap-2">
              {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                    priority === p
                      ? `${priorityConfig[p].className} ring-2 ring-offset-2 ring-offset-slate-800 ring-current`
                      : 'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:border-slate-600 hover:text-slate-300'
                  }`}
                >
                  {priorityConfig[p].icon}
                  {priorityConfig[p].label}
                </button>
              ))}
            </div>
          </div>

          {/* Column Selection */}
          <div className="space-y-2">
            <label htmlFor="column" className="block text-sm font-medium text-slate-300">
              Column
            </label>
            <select
              id="column"
              value={columnId}
              onChange={(e) => setColumnId(e.target.value as ColumnId)}
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600/50 rounded-xl text-slate-100 focus:outline-none focus:border-cosmic-blue/50 focus:ring-2 focus:ring-cosmic-blue/20 transition-all appearance-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 12px center',
                backgroundSize: '20px',
              }}
            >
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-3 rounded-xl bg-slate-800/50 text-slate-300 font-medium hover:bg-slate-700/50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-cosmic-blue to-cosmic-purple text-white font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
