'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Bell, Search, Settings, Command } from 'lucide-react'

export function DashboardHeader() {
  return (
    <header className="flex items-center justify-between pb-6 border-b border-silver-300/10">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-metallic-gradient flex items-center justify-center shadow-metallic">
            <Command className="h-5 w-5 text-void" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-metallic">Cockpit A1</h1>
            <p className="text-sm text-silver-500">Universal Command Center</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-silver-500" />
          <input
            type="text"
            placeholder="Search..."
            className="h-10 w-64 rounded-lg border border-silver-300/20 bg-void-light/50 pl-10 pr-4 text-sm text-silver-200 placeholder:text-silver-600 focus:outline-none focus:ring-2 focus:ring-silver-300/30"
          />
        </div>

        <Button variant="secondary" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-emerald-500 text-[10px] font-medium flex items-center justify-center text-void">3</span>
        </Button>

        <Button variant="ghost" size="icon">
          <Settings className="h-4 w-4" />
        </Button>

        <Avatar className="h-10 w-10 border-2 border-silver-300/20">
          <AvatarImage src="" />
          <AvatarFallback>JD</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
