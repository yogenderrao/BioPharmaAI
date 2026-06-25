import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { ContentArea } from './ContentArea'

export function AppShell() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-deep-900">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <TopBar />
        <ContentArea>
          <Outlet />
        </ContentArea>
      </div>
    </div>
  )
}
