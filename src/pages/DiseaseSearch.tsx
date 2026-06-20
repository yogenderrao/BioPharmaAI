import { Search, Filter, Grid3X3, List, Activity, Users, Pill, Dna } from 'lucide-react'
import { diseases } from '../data/mockData'
import DiseaseCard from '../components/DiseaseCard'
import StatCard from '../components/StatCard'

export default function DiseaseSearch() {
  const active = diseases.filter((d) => d.status === 'active').length
  const pipeline = diseases.reduce((s, d) => s + d.drugsInPipeline, 0)
  const targets = diseases.reduce((s, d) => s + d.proteinTargets.length, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-surface-100">Disease Search</h1>
          <p className="mt-1 text-sm text-surface-400">
            Browse and analyze disease targets in the drug discovery pipeline
          </p>
        </div>
        <div className="relative w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search diseases..."
            className="w-full rounded-lg border border-surface-700 bg-surface-800 py-2 pl-10 pr-4 text-sm text-surface-200 placeholder-surface-500 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Activity} label="Diseases" value={diseases.length} changeType="positive" change={`${active} active`} />
        <StatCard icon={Dna} label="Gene Targets" value={diseases.reduce((s, d) => s + d.geneMutations.length, 0)} />
        <StatCard icon={Pill} label="Pipeline Drugs" value={pipeline} changeType="positive" change="across all programs" />
        <StatCard icon={Users} label="Protein Targets" value={targets} />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-surface-400">{diseases.length} diseases in database</p>
        <div className="flex items-center gap-2">
          <button className="rounded-lg border border-surface-700 p-2 text-surface-400 hover:bg-surface-800 transition-colors">
            <Filter size={16} />
          </button>
          <button className="rounded-lg border border-surface-700 bg-surface-800 p-2 text-surface-200 transition-colors">
            <Grid3X3 size={16} />
          </button>
          <button className="rounded-lg border border-surface-700 p-2 text-surface-400 hover:bg-surface-800 transition-colors">
            <List size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {diseases.map((disease) => (
          <DiseaseCard key={disease.id} disease={disease} />
        ))}
      </div>
    </div>
  )
}
