import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import DiseaseSearch from './pages/DiseaseSearch'
import ProteinSearch from './pages/ProteinSearch'
import DrugExplorer from './pages/DrugExplorer'
import AIResearchAssistant from './pages/AIResearchAssistant'
import ReportGenerator from './pages/ReportGenerator'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="diseases" element={<DiseaseSearch />} />
        <Route path="proteins" element={<ProteinSearch />} />
        <Route path="drugs" element={<DrugExplorer />} />
        <Route path="assistant" element={<AIResearchAssistant />} />
        <Route path="reports" element={<ReportGenerator />} />
      </Route>
    </Routes>
  )
}
