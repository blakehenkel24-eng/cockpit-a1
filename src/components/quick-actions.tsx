'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  Plus, 
  FileText, 
  Users, 
  Settings, 
  Zap,
  ArrowRight
} from 'lucide-react'

const actions = [
  {
    label: 'New Project',
    icon: Plus,
    description: 'Create a new workspace',
  },
  {
    label: 'Add Member',
    icon: Users,
    description: 'Invite team members',
  },
  {
    label: 'Generate Report',
    icon: FileText,
    description: 'Export analytics data',
  },
  {
    label: 'System Settings',
    icon: Settings,
    description: 'Configure preferences',
  },
]

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-silver-300" />
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => {
            const Icon = action.icon
            return (
              <Button
                key={action.label}
                variant="secondary"
                className="h-auto flex-col items-start gap-2 p-4 text-left hover:bg-void-lighter group"
              >
                <div className="flex items-center justify-between w-full">
                  <div className="h-8 w-8 rounded-lg bg-silver-300/10 flex items-center justify-center group-hover:bg-silver-300/20 transition-colors">
                    <Icon className="h-4 w-4 text-silver-300" />
                  </div>
                  <ArrowRight className="h-3 w-3 text-silver-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div>
                  <div className="text-sm font-medium text-silver-200">{action.label}</div>
                  <div className="text-xs text-silver-500">{action.description}</div>
                </div>
              </Button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
