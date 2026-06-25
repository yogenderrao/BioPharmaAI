import { useUIStore } from '@/stores/ui-store'

export function TopBar() {
  const globalSearchQuery = useUIStore((s) => s.globalSearchQuery)
  const setSearchQuery = useUIStore((s) => s.setSearchQuery)

  return (
    <header className="h-14 bg-surface-700 border-b border-border-600 flex items-center px-6 gap-4 shrink-0">
      <h1 className="text-[15px] font-semibold text-text-primary whitespace-nowrap">
        <span className="text-accent-primary">BioPharma</span>AI
      </h1>
      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent-primary-dim text-accent-primary border border-accent-primary/20">
        Research Copilot · v2.4
      </span>

      <div className="flex-1 max-w-md relative ml-auto">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm">🔍</span>
        <input
          type="text"
          placeholder="Search proteins, ligands, literature..."
          value={globalSearchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-8 pl-9 pr-3 bg-card-600 border border-border-600 rounded-md text-[13px] text-text-primary outline-none placeholder:text-text-tertiary focus:border-accent-primary focus:bg-elevated-400 transition-colors"
        />
      </div>

      <div className="flex items-center gap-3">
        <button className="w-8 h-8 rounded-md flex items-center justify-center text-text-tertiary hover:bg-card-600 hover:text-text-secondary transition-colors text-sm relative">
          🔔
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent-rose" />
        </button>
        <button className="w-8 h-8 rounded-md flex items-center justify-center text-text-tertiary hover:bg-card-600 hover:text-text-secondary transition-colors text-sm">
          ⚙️
        </button>
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center text-[11px] font-bold text-white cursor-pointer">
          DR
        </div>
      </div>
    </header>
  )
}
