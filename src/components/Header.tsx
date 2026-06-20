import { Bell, Search, ChevronDown } from 'lucide-react'

export default function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b border-surface-800 bg-surface-900/80 px-6 backdrop-blur-sm">
      <div className="relative w-80">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
        <input
          type="text"
          placeholder="Search models, datasets, experiments..."
          className="w-full rounded-lg border border-surface-700 bg-surface-800 py-2 pl-10 pr-4 text-sm text-surface-200 placeholder-surface-500 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="relative rounded-lg p-2 text-surface-400 hover:bg-surface-800 hover:text-surface-200 transition-colors">
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-500" />
        </button>
        <div className="flex items-center gap-2 rounded-lg px-3 py-1.5 hover:bg-surface-800 transition-colors cursor-pointer">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white">
            DP
          </div>
          <div className="text-sm">
            <p className="text-surface-200 font-medium leading-tight">Dr. Patel</p>
            <p className="text-xs text-surface-400">Researcher</p>
          </div>
          <ChevronDown size={14} className="text-surface-400" />
        </div>
      </div>
    </header>
  )
}
