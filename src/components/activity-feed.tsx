'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { formatRelativeTime } from '@/lib/utils'

const activities = [
  {
    id: 1,
    user: 'Sarah Chen',
    action: 'deployed to production',
    target: 'v2.4.0',
    time: new Date(Date.now() - 1000 * 60 * 5),
    type: 'deploy',
  },
  {
    id: 2,
    user: 'Mike Ross',
    action: 'merged pull request',
    target: '#342',
    time: new Date(Date.now() - 1000 * 60 * 30),
    type: 'merge',
  },
  {
    id: 3,
    user: 'Emily Davis',
    action: 'created new project',
    target: 'Cockpit A1',
    time: new Date(Date.now() - 1000 * 60 * 60 * 2),
    type: 'create',
  },
  {
    id: 4,
    user: 'Alex Kim',
    action: 'updated documentation',
    target: 'API Reference',
    time: new Date(Date.now() - 1000 * 60 * 60 * 4),
    type: 'update',
  },
  {
    id: 5,
    user: 'Jordan Lee',
    action: 'resolved incident',
    target: '#INC-892',
    time: new Date(Date.now() - 1000 * 60 * 60 * 6),
    type: 'resolve',
  },
]

const typeColors: Record<string, 'default' | 'success' | 'warning' | 'destructive'> = {
  deploy: 'success',
  merge: 'default',
  create: 'warning',
  update: 'default',
  resolve: 'success',
}

export function ActivityFeed() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest actions across your workspace</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-4 p-3 rounded-lg hover:bg-silver-300/5 transition-colors group"
            >
              <Avatar className="h-9 w-9">
                <AvatarFallback className="text-xs">
                  {activity.user.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm text-silver-200">
                  <span className="font-medium">{activity.user}</span>{' '}
                  {activity.action}{' '}
                  <span className="text-silver-300">{activity.target}</span>
                </p>
                <p className="text-xs text-silver-500 mt-0.5">
                  {formatRelativeTime(activity.time)}
                </p>
              </div>
              
              <Badge variant={typeColors[activity.type]} className="shrink-0">
                {activity.type}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
