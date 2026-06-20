import { Pill, Target, FlaskConical, AlertTriangle, Plus } from 'lucide-react'
import { drugCandidates } from '../data/mockData'
import DrugCard from '../components/DrugCard'
import StatCard from '../components/StatCard'

export default function DrugExplorer() {
  const active = drugCandidates.filter((d) => d.status === 'active').length
  const passLipinski = drugCandidates.filter((d) => d.lipinskiPass).length
  const lowTox = drugCandidates.filter((d) => d.toxicity === 'low').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-surface-100">Drug Explorer</h1>
          <p className="mt-1 text-sm text-surface-400">
            Evaluate drug candidates with molecular properties and Lipinski analysis
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 transition-colors">
          <Plus size={16} />
          Register Compound
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Pill} label="Candidates" value={drugCandidates.length} changeType="positive" change={`${active} active`} />
        <StatCard icon={Target} label="Lipinski Pass" value={passLipinski} changeType="positive" change={`${((passLipinski / drugCandidates.length) * 100).toFixed(0)}% pass rate`} />
        <StatCard icon={FlaskConical} label="Low Toxicity" value={lowTox} changeType="positive" change={`${((lowTox / drugCandidates.length) * 100).toFixed(0)}% favorable`} />
        <StatCard icon={AlertTriangle} label="Phase III" value={drugCandidates.filter((d) => d.phase === 'phase3').length} changeType="positive" change="late stage" />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-surface-400">{drugCandidates.length} compounds in database</p>
        <div className="flex items-center gap-2 text-xs text-surface-400">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-accent-500" />
            Lipinski pass
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Lipinski fail
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {drugCandidates.map((drug) => (
          <DrugCard key={drug.id} drug={drug} />
        ))}
      </div>
    </div>
  )
}
