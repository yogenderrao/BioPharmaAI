import {
  Activity,
  Dna,
  Pill,
  FileText,
  TrendingUp,
  Target,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts'
import StatCard from '../components/StatCard'
import ActivityFeed from '../components/ActivityFeed'
import { dashboardStats, activities, diseases, drugCandidates } from '../data/mockData'

const pipelineData = diseases.map((d) => ({
  name: d.name.split(' ')[0],
  drugs: d.drugsInPipeline,
}))

const lipinskiData = [
  { name: 'Pass (0-1 violations)', value: drugCandidates.filter((d) => d.lipinskiPass).length },
  { name: 'Fail (2+ violations)', value: drugCandidates.filter((d) => !d.lipinskiPass).length },
]

const LIPINSKI_COLORS = ['#10b981', '#ef4444']

const phaseData = [
  { phase: 'Preclinical', count: drugCandidates.filter((d) => d.phase === 'preclinical').length },
  { phase: 'Phase I', count: drugCandidates.filter((d) => d.phase === 'phase1').length },
  { phase: 'Phase II', count: drugCandidates.filter((d) => d.phase === 'phase2').length },
  { phase: 'Phase III', count: drugCandidates.filter((d) => d.phase === 'phase3').length },
]

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-surface-100">Dashboard</h1>
        <p className="mt-1 text-sm text-surface-400">
          Drug discovery pipeline overview at a glance
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Activity}
          label="Diseases Analyzed"
          value={dashboardStats.diseasesAnalyzed}
          change="6 active studies"
          changeType="positive"
        />
        <StatCard
          icon={Dna}
          label="Proteins Identified"
          value={dashboardStats.proteinsIdentified}
          change="6 with resolved structures"
          changeType="positive"
        />
        <StatCard
          icon={Pill}
          label="Drug Candidates"
          value={dashboardStats.drugCandidates}
          change="75% Lipinski pass rate"
          changeType="positive"
        />
        <StatCard
          icon={FileText}
          label="Research Reports"
          value={dashboardStats.researchReports}
          change={`${dashboardStats.activeStudies} active studies`}
          changeType="positive"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-surface-800 bg-surface-900 p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-surface-100">Drug Pipeline by Disease</h3>
              <p className="text-xs text-surface-400">Active drug candidates per indication</p>
            </div>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="drugs" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <ActivityFeed activities={activities.slice(0, 6)} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-surface-800 bg-surface-900 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-surface-100">Lipinski Rule of Five</h3>
            <div className="flex items-center gap-1 text-xs text-surface-400">
              <Target size={14} />
              Drug-likeness distribution
            </div>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={lipinskiData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {lipinskiData.map((_, i) => (
                    <Cell key={i} fill={LIPINSKI_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-surface-800 bg-surface-900 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-surface-100">Clinical Phase Distribution</h3>
            <div className="flex items-center gap-1 text-xs text-surface-400">
              <TrendingUp size={14} />
              Development stage
            </div>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={phaseData}>
                <defs>
                  <linearGradient id="phaseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="phase" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#818cf8"
                  fill="url(#phaseGrad)"
                  strokeWidth={2}
                  name="Candidates"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
