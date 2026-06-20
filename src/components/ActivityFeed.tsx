import { Clock, Search, Dna, Pill, FileText } from 'lucide-react'
import type { Activity } from '../types'

const typeConfig = {
  disease: { icon: Search, color: 'text-red-400 bg-red-500/10' },
  protein: { icon: Dna, color: 'text-blue-400 bg-blue-500/10' },
  drug: { icon: Pill, color: 'text-purple-400 bg-purple-500/10' },
  report: { icon: FileText, color: 'text-amber-400 bg-amber-500/10' },
}

interface ActivityFeedProps {
  activities: Activity[]
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <div className="rounded-xl border border-surface-800 bg-surface-900">
      <div className="border-b border-surface-800 px-5 py-4">
        <h3 className="text-sm font-semibold text-surface-100">Recent Activity</h3>
      </div>
      <div className="divide-y divide-surface-800">
        {activities.map((act) => {
          const cfg = typeConfig[act.type]
          const Icon = cfg.icon
          return (
            <div key={act.id} className="flex items-start gap-3 px-5 py-3.5">
              <div className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg ${cfg.color}`}>
                <Icon size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-surface-200">
                  <span className="font-medium text-surface-100">{act.target}</span>
                  {' '}{act.action}
                </p>
                <div className="mt-1 flex items-center gap-3 text-xs text-surface-400">
                  <span>{act.user}</span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} />
                    {formatRelative(act.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function formatRelative(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}
