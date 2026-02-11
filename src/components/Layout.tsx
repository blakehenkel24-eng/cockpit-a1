'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Bot, 
  Clock, 
  Settings, 
  Activity,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { useGatewayStatus } from '@/hooks/useOpenClaw';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/agents', label: 'Agents', icon: Bot },
  { href: '/cron', label: 'Cron Jobs', icon: Clock },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const gateway = useGatewayStatus();

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 p-2 silver-card rounded-lg lg:hidden"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 silver-card z-40 transform transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-silver-300 to-silver-500 flex items-center justify-center">
              <Activity className="w-5 h-5 text-slate-900" />
            </div>
            <div>
              <h1 className="text-xl font-bold silver-gradient">Cockpit A1</h1>
              <p className="text-xs text-silver-400">OpenClaw Control</p>
            </div>
          </div>

          {/* Gateway Status */}
          <div className="mb-6 p-3 rounded-lg bg-slate-800/50 border border-silver-700/30">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${gateway.connected ? 'status-online' : 'status-offline'}`} />
              <span className="text-xs font-medium text-silver-300">
                {gateway.connected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <p className="text-xs text-silver-500">{gateway.url}</p>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-silver-700/30 to-transparent border-l-2 border-silver-400 text-silver-200'
                      : 'text-silver-400 hover:text-silver-200 hover:bg-silver-800/30'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-silver-300' : ''} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="absolute bottom-6 left-6 right-6">
            <div className="p-4 rounded-lg bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-silver-700/20">
              <p className="text-xs text-silver-500 mb-1">System Version</p>
              <p className="text-sm font-medium text-silver-300">{gateway.version}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <main className="lg:ml-64 min-h-screen">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}