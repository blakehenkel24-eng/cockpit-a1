'use client';

import { Draggable } from '@hello-pangea/dnd';
import { Task, Priority, useKanbanStore } from '@/lib/kanban-store';
import { useState, useRef, useEffect } from 'react';
import { Pencil, Trash2, X, Check, AlertCircle, AlertTriangle, Info } from 'lucide-react';

interface KanbanCardProps {
  task: Task;
  index: number;
}

const priorityConfig: Record<Priority, { label: string; className: string; icon: React.ReactNode }> = {
  low: {
    label: 'Low',
    className: 'priority-low',
    icon: <Info className="w-3 h-3" />,
  },
  medium: {
    label: 'Medium',
    className: 'priority-medium',
    icon: <AlertCircle className="w-3 h-3" />,
  },
  high: {
    label: 'High',
    className: 'priority-high',
    icon: <AlertTriangle className="w-3 h-3" />,
  },
};

export default function KanbanCard({ task, index }: KanbanCardProps) {
  const { updateTask, deleteTask } = useKanbanStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description);
  const [editPriority, setEditPriority] = useState<Priority>(task.priority);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (editTitle.trim()) {
      updateTask(task.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        priority: editPriority,
      });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditPriority(task.priority);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(task.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const priority = priorityConfig[task.priority];

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`silver-card silver-border rounded-lg p-4 group transition-all duration-200 ${
            snapshot.isDragging
              ? 'shadow-2xl rotate-2 scale-105 opacity-90'
              : 'hover:shadow-lg hover:border-slate-500/40'
          }`}
          style={provided.draggableProps.style}
        >
          {isEditing ? (
            <div className="space-y-3" onKeyDown={handleKeyDown}>
              <input
                ref={titleInputRef}
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900/50 border border-slate-600/50 rounded-md text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cosmic-blue/50 focus:ring-1 focus:ring-cosmic-blue/30"
                placeholder="Task title..."
              />
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900/50 border border-slate-600/50 rounded-md text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cosmic-blue/50 focus:ring-1 focus:ring-cosmic-blue/30 resize-none"
                rows={2}
                placeholder="Description (optional)..."
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setEditPriority(p)}
                      className={`px-2 py-1 rounded text-xs font-medium border transition-all ${
                        editPriority === p
                          ? priorityConfig[p].className
                          : 'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:border-slate-600'
                      }`}
                    >
                      {priorityConfig[p].label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={handleCancel}
                    className="p-1.5 rounded-md hover:bg-slate-700/50 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleSave}
                    className="p-1.5 rounded-md bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="font-medium text-slate-100 text-sm leading-tight flex-1">
                  {task.title}
                </h4>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1 rounded hover:bg-slate-700/50 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleDelete}
                    className="p-1 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              
              {task.description && (
                <p className="text-slate-400 text-xs mb-3 line-clamp-3">
                  {task.description}
                </p>
              )}
              
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${priority.className}`}
                >
                  {priority.icon}
                  {priority.label}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(task.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </Draggable>
  );
}
