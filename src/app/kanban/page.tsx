'use client';

import KanbanBoard from './KanbanBoard';
import { Layout, Sparkles } from 'lucide-react';

export default function KanbanPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-40 silver-surface silver-border border-b backdrop-blur-xl">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-cosmic-blue-500 to-cosmic-purple-500 shadow-lg">
                <Layout className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-100">
                  Kanban Board
                </h1>
                <p className="text-xs text-slate-400">
                  Cockpit A1 Task Management
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700/50">
                <Sparkles className="w-4 h-4 text-cosmic-blue-500" />
                <span className="text-sm text-slate-400">Drag & drop to organize</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Board */}
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <KanbanBoard />
      </div>
    </main>
  );
}
