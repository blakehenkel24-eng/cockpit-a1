'use client';

import { DragDropContext, DropResult, Droppable } from '@hello-pangea/dnd';
import { useKanbanStore } from '@/lib/kanban-store';
import KanbanColumn from './KanbanColumn';
import { useEffect, useState } from 'react';

export default function KanbanBoard() {
  const { columns, columnOrder, moveTask, reorderTasks, isHydrated } = useKanbanStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId, type } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    if (type === 'task') {
      const sourceColumnId = source.droppableId as 'todo' | 'in-progress' | 'done';
      const destinationColumnId = destination.droppableId as 'todo' | 'in-progress' | 'done';

      if (sourceColumnId === destinationColumnId) {
        // Reordering within the same column
        reorderTasks(sourceColumnId, source.index, destination.index);
      } else {
        // Moving to a different column
        moveTask(draggableId, sourceColumnId, destinationColumnId, destination.index);
      }
    }
  };

  if (!mounted || !isHydrated) {
    return (
      <div className="flex gap-6 overflow-x-auto pb-4 px-2 min-h-[600px]">
        {columnOrder.map((columnId) => (
          <div
            key={columnId}
            className="w-80 flex-shrink-0 silver-surface silver-border rounded-xl p-4 animate-pulse"
          >
            <div className="h-6 bg-slate-700/50 rounded w-24 mb-4" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-slate-700/30 rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-6 overflow-x-auto pb-4 px-2 min-h-[600px]">
        {columnOrder.map((columnId) => {
          const column = columns[columnId];
          return <KanbanColumn key={column.id} column={column} />;
        })}
      </div>
    </DragDropContext>
  );
}
