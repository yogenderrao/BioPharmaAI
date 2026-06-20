import { Search, Filter, Grid3X3, List, Dna, CheckCircle2, Layers } from 'lucide-react'
import { proteins } from '../data/mockData'
import ProteinInfoPanel from '../components/ProteinInfoPanel'
import StatCard from '../components/StatCard'

export default function ProteinSearch() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-surface-100">Protein Search</h1>
          <p className="mt-1 text-sm text-surface-400">
            Explore protein targets with structural and functional annotations
          </p>
        </div>
        <div className="relative w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search by name, UniProt ID..."
            className="w-full rounded-lg border border-surface-700 bg-surface-800 py-2 pl-10 pr-4 text-sm text-surface-200 placeholder-surface-500 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Dna} label="Total Proteins" value={proteins.length} />
        <StatCard
          icon={CheckCircle2}
          label="Resolved Structures"
          value={proteins.filter((p) => p.structureStatus === 'resolved').length}
          changeType="positive"
          change="X-ray / Cryo-EM"
        />
        <StatCard
          icon={Layers}
          label="Avg. Domains"
          value={(proteins.reduce((s, p) => s + p.domains.length, 0) / proteins.length).toFixed(1)}
        />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-surface-400">{proteins.length} protein targets</p>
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

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {proteins.map((protein) => (
          <ProteinInfoPanel key={protein.id} protein={protein} />
        ))}
      </div>
    </div>
  )
}
