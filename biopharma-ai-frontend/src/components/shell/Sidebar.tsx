import { NavLink } from 'react-router-dom'
import { useUIStore } from '@/stores/ui-store'

const navItems = [
  { to: '/', icon: '🔍', label: 'Home' },
  { to: '/research', icon: '💬', label: 'Research' },
  { to: '/workspace', icon: '📄', label: 'Workspace' },
  { to: '/report', icon: '📋', label: 'Report' },
  { to: '/about', icon: 'ℹ️', label: 'About' },
]

export function Sidebar() {
  const activeScreen = useUIStore((s) => s.activeScreen)

  return (
    <aside className="w-16 bg-surface-700 border-r border-border-600 flex flex-col items-center py-4 gap-1 shrink-0 z-10">
      <div className="w-9 h-9 rounded-md bg-gradient-to-br from-accent-primary to-cyan-600 flex items-center justify-center text-sm font-extrabold text-white mb-5">
        BA
      </div>
      <nav className="flex flex-col gap-0.5 flex-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className="w-10 h-10 rounded-md flex items-center justify-center text-lg transition-colors hover:bg-card-600 hover:text-text-secondary data-[active=true]:bg-accent-primary-dim data-[active=true]:text-accent-primary relative"
            data-active={activeScreen === item.to.replace('/', '') || (activeScreen === 'home' && item.to === '/')}
          >
            {item.icon}
          </NavLink>
        ))}
      </nav>
      <div className="flex flex-col gap-0.5 mt-auto">
        <button className="w-10 h-10 rounded-md flex items-center justify-center text-text-tertiary hover:bg-card-600 hover:text-text-secondary transition-colors text-lg">
          ⚙️
        </button>
        <button className="w-10 h-10 rounded-md flex items-center justify-center text-text-tertiary hover:bg-card-600 hover:text-text-secondary transition-colors text-lg">
          👤
        </button>
      </div>
    </aside>
  )
}
