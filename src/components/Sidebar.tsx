import { NavLink } from 'react-router-dom'
import {
  Dna,
  LayoutDashboard,
  Search,
  Pill,
  Bot,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/diseases', icon: Search, label: 'Disease Search' },
  { to: '/proteins', icon: Dna, label: 'Protein Search' },
  { to: '/drugs', icon: Pill, label: 'Drug Explorer' },
  { to: '/assistant', icon: Bot, label: 'AI Assistant' },
  { to: '/reports', icon: FileText, label: 'Report Generator' },
]

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={`flex flex-col border-r border-surface-800 bg-surface-900 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="flex h-14 items-center gap-2 border-b border-surface-800 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
          <Dna size={18} className="text-white" />
        </div>
        {!collapsed && (
          <span className="text-sm font-semibold tracking-wide text-surface-100">
            BioPharma<span className="text-primary-400">AI</span>
          </span>
        )}
      </div>

      <nav className="flex-1 space-y-1 p-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-600/20 text-primary-300'
                  : 'text-surface-400 hover:bg-surface-800 hover:text-surface-200'
              }`
            }
          >
            <item.icon size={18} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-surface-800 p-2">
        <button
          onClick={onToggle}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-surface-400 hover:bg-surface-800 hover:text-surface-200 transition-colors"
        >
          {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /> Collapse</>}
        </button>
      </div>
    </aside>
  )
}
