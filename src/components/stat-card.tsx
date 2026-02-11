'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  DollarSign, 
  Users, 
  Activity, 
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react'

const iconMap = {
  dollar: DollarSign,
  users: Users,
  activity: Activity,
  check: CheckCircle2,
}

interface StatCardProps {
  title: string
  value: string
  change: string
  trend: 'up' | 'down' | 'neutral'
  icon: keyof typeof iconMap
}

export function StatCard({ title, value, change, trend, icon }: StatCardProps) {
  const Icon = iconMap[icon]
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor = trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-silver-500'

  return (
    <Card className="animate-slide-up">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-silver-400">{title}</CardTitle>
        <div className="h-8 w-8 rounded-lg bg-silver-300/10 flex items-center justify-center">
          <Icon className="h-4 w-4 text-silver-300" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-silver-100">{value}</div>
        <div className="flex items-center gap-1 mt-1">
          <TrendIcon className={`h-3 w-3 ${trendColor}`} />
          <span className={`text-xs ${trendColor}`}>{change}</span>
          <span className="text-xs text-silver-500">from last month</span>
        </div>
      </CardContent>
    </Card>
  )
}
