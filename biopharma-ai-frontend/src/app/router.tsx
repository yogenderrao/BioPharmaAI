import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/components/shell/AppShell'
import { AIResearchHome } from '@/screens/research-home/AIResearchHome'
import { ResearchSession } from '@/screens/research-session/ResearchSession'
import { ResearchWorkspace } from '@/screens/research-workspace/ResearchWorkspace'
import { ReportGenerator } from '@/screens/report-generator/ReportGenerator'
import { About } from '@/screens/about/About'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <AIResearchHome /> },
      { path: 'research/:sessionId', element: <ResearchSession /> },
      { path: 'workspace/:sessionId', element: <ResearchWorkspace /> },
      { path: 'report/:reportId', element: <ReportGenerator /> },
      { path: 'about', element: <About /> },
    ],
  },
])
