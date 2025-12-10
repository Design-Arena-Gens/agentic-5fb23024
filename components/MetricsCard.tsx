'use client'

import { TrendingUp, TrendingDown } from 'lucide-react'

interface MetricsCardProps {
  icon: React.ReactNode
  title: string
  value: string
  change: string
  trend: 'up' | 'down'
  color: 'blue' | 'green' | 'purple' | 'orange'
}

export default function MetricsCard({ icon, title, value, change, trend, color }: MetricsCardProps) {
  const colorClasses = {
    blue: 'text-blue-400 border-blue-500/30',
    green: 'text-green-400 border-green-500/30',
    purple: 'text-purple-400 border-purple-500/30',
    orange: 'text-orange-400 border-orange-500/30',
  }

  const trendColor = trend === 'up' ? 'text-green-400' : 'text-red-400'

  return (
    <div className={`bg-slate-800/50 backdrop-blur-sm border ${colorClasses[color]} rounded-xl p-6 hover:scale-105 transition`}>
      <div className="flex items-start justify-between mb-4">
        <div className={colorClasses[color]}>{icon}</div>
        <div className={`flex items-center space-x-1 text-sm ${trendColor}`}>
          {trend === 'up' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          <span>{change}</span>
        </div>
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-gray-400 text-sm">{title}</div>
    </div>
  )
}
