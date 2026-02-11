import Navigation from '@/components/Navigation';

export default function KanbanPage() {
  return (
    <div className="flex min-h-screen bg-slate-950">
      <Navigation />
      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-slate-200 to-blue-400 bg-clip-text text-transparent mb-2">
              Kanban Board
            </h1>
            <p className="text-slate-500">Manage your tasks and workflows</p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {['To Do', 'In Progress', 'Done'].map((column) => (
              <div key={column} className="bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                <h3 className="text-slate-300 font-medium mb-4 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    column === 'To Do' ? 'bg-slate-500' :
                    column === 'In Progress' ? 'bg-cyan-400' :
                    'bg-green-400'
                  }`} />
                  {column}
                </h3>
                <div className="space-y-3">
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-cyan-500/30 transition-colors cursor-pointer">
                    <p className="text-slate-300 text-sm">Sample task in {column}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
