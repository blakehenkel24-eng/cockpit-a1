'use client';

import { Droppable } from '@hello-pangea/dnd';
import { Column, useKanbanStore } from '@/lib/kanban-store';
import KanbanCard from './KanbanCard';
import { Plus, Circle, Clock, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import AddTaskModal from './AddTaskModal';

interface KanbanColumnProps {
  column: Column;
}

const columnIcons = {
  'todo': Circle,
  'in-progress': Clock,
  'done': CheckCircle2,
};

const columnColors = {
  'todo': 'text-slate-400',
  'in-progress': 'text-cosmic-blue',
  'done': 'text-emerald-400',
};

export default function KanbanColumn({ column }: KanbanColumnProps) {
  const { tasks } = useKanbanStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  const columnTasks = column.taskIds.map((taskId) => tasks[taskId]).filter(Boolean);
  const Icon = columnIcons[column.id];
  const colorClass = columnColors[column.id];

  return (
    <>
      <div className="w-80 flex-shrink-0 silver-surface silver-border rounded-xl flex flex-col max-h-[calc(100vh-12rem)]">
        {/* Header */}
        <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${colorClass}`} />
            <h3 className="font-semibold text-slate-200">{column.title}</h3>
            <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-700/50 text-slate-400">
              {columnTasks.length}
            </span>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="p-1.5 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Task List */}
        <Droppable droppableId={column.id} type="task">
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`flex-1 p-3 space-y-3 overflow-y-auto min-h-[200px] transition-colors rounded-b-xl ${
                snapshot.isDraggingOver ? 'bg-cosmic-blue/5' : ''
              }`}
            >
              {columnTasks.map((task, index) => (
                <KanbanCard key={task.id} task={task} index={index} />
              ))}
              {provided.placeholder}
              
              {columnTasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                  <Icon className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm">No tasks</p>
                  <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="mt-2 text-xs text-cosmic-blue hover:text-cosmic-blue/80 transition-colors"
                  >
                    Add a task
                  </button>
                </div>
              )}
            </div>
          )}
        </Droppable>
      </div>

      <AddTaskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        defaultColumnId={column.id}
      />
    </>
  );
}
