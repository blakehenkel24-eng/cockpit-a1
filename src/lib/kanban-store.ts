import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
// Alias for components that expect Priority
export type Priority = TaskPriority;
// Alias for components that expect ColumnId
export type ColumnId = TaskStatus;

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: ColumnId;
  title: string;
  taskIds: string[];
}

interface KanbanState {
  tasks: Record<string, Task>;
  columns: Record<ColumnId, Column>;
  columnOrder: ColumnId[];
  isHydrated: boolean;
  addTask: (title: string, description: string, priority: TaskPriority, columnId: ColumnId) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, sourceColumnId: ColumnId, destColumnId: ColumnId, destIndex: number) => void;
  reorderTasks: (columnId: ColumnId, sourceIndex: number, destIndex: number) => void;
  setIsHydrated: (value: boolean) => void;
}

const initialColumns: Record<ColumnId, Column> = {
  'todo': { id: 'todo', title: 'Todo', taskIds: [] },
  'in-progress': { id: 'in-progress', title: 'In Progress', taskIds: [] },
  'done': { id: 'done', title: 'Done', taskIds: [] },
};

const initialColumnOrder: ColumnId[] = ['todo', 'in-progress', 'done'];

export const useKanbanStore = create<KanbanState>()(
  persist(
    (set, get) => ({
      tasks: {},
      columns: initialColumns,
      columnOrder: initialColumnOrder,
      isHydrated: false,

      addTask: (title, description, priority, columnId) => {
        const id = typeof crypto !== 'undefined' 
          ? crypto.randomUUID() 
          : `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newTask: Task = {
          id,
          title,
          description,
          status: columnId,
          priority,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          tasks: { ...state.tasks, [id]: newTask },
          columns: {
            ...state.columns,
            [columnId]: {
              ...state.columns[columnId],
              taskIds: [...state.columns[columnId].taskIds, id],
            },
          },
        }));
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: {
            ...state.tasks,
            [id]: { ...state.tasks[id], ...updates, updatedAt: new Date().toISOString() },
          },
        }));
      },

      deleteTask: (id) => {
        set((state) => {
          const { [id]: deletedTask, ...remainingTasks } = state.tasks;
          const columnId = deletedTask?.status;
          
          return {
            tasks: remainingTasks,
            columns: columnId
              ? {
                  ...state.columns,
                  [columnId]: {
                    ...state.columns[columnId],
                    taskIds: state.columns[columnId].taskIds.filter((taskId) => taskId !== id),
                  },
                }
              : state.columns,
          };
        });
      },

      moveTask: (taskId, sourceColumnId, destColumnId, destIndex) => {
        set((state) => {
          const sourceTaskIds = [...state.columns[sourceColumnId].taskIds];
          const destTaskIds = sourceColumnId === destColumnId 
            ? sourceTaskIds 
            : [...state.columns[destColumnId].taskIds];

          // Remove from source
          const [movedTaskId] = sourceTaskIds.splice(sourceTaskIds.indexOf(taskId), 1);
          
          // Insert at destination
          destTaskIds.splice(destIndex, 0, movedTaskId);

          return {
            tasks: {
              ...state.tasks,
              [taskId]: { ...state.tasks[taskId], status: destColumnId, updatedAt: new Date().toISOString() },
            },
            columns: {
              ...state.columns,
              [sourceColumnId]: { ...state.columns[sourceColumnId], taskIds: sourceTaskIds },
              [destColumnId]: { ...state.columns[destColumnId], taskIds: destTaskIds },
            },
          };
        });
      },

      reorderTasks: (columnId, sourceIndex, destIndex) => {
        set((state) => {
          const taskIds = [...state.columns[columnId].taskIds];
          const [movedTaskId] = taskIds.splice(sourceIndex, 1);
          taskIds.splice(destIndex, 0, movedTaskId);

          return {
            columns: {
              ...state.columns,
              [columnId]: { ...state.columns[columnId], taskIds },
            },
          };
        });
      },

      setIsHydrated: (value) => set({ isHydrated: value }),
    }),
    {
      name: 'cockpit-kanban-storage',
      onRehydrateStorage: () => (state) => {
        state?.setIsHydrated(true);
      },
    }
  )
);
