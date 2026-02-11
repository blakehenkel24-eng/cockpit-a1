import Navigation from '@/components/Navigation';
import { ReactNode } from 'react';

export default function ChatLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <Navigation />
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
