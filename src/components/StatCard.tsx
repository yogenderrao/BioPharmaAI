import { type LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  change?: string
  changeType?: 'positive' | 'negative'
}

export default function StatCard({ icon: Icon, label, value, change, changeType }: StatCardProps) {
  return (
    <div className="rounded-xl border border-surface-800 bg-surface-900 p-5 transition-colors hover:border-surface-700">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600/10 text-primary-400">
          <Icon size={20} />
        </div>
        {change && (
          <span
            className={`rounded-md px-2 py-0.5 text-xs font-medium ${
              changeType === 'positive'
                ? 'bg-accent-500/10 text-accent-400'
                : 'bg-red-500/10 text-red-400'
            }`}
          >
            {change}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-xs font-medium uppercase tracking-wider text-surface-400">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-surface-100">{value}</p>
      </div>
    </div>
  )
}
