import { Dna, Activity, Pill, Users } from 'lucide-react'
import type { Disease } from '../types'

const categoryStyles: Record<string, string> = {
  neurodegenerative: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  oncological: 'bg-red-500/10 text-red-400 border-red-500/20',
  genetic: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  autoimmune: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  metabolic: 'bg-green-500/10 text-green-400 border-green-500/20',
}

interface DiseaseCardProps {
  disease: Disease
}

export default function DiseaseCard({ disease }: DiseaseCardProps) {
  return (
    <div className="rounded-xl border border-surface-800 bg-surface-900 p-5 transition-all hover:border-surface-700 hover:shadow-lg hover:shadow-black/10">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-red-400">
          <Activity size={20} />
        </div>
        <span className={`rounded-md border px-2.5 py-0.5 text-xs font-medium capitalize ${categoryStyles[disease.category]}`}>
          {disease.category}
        </span>
      </div>
      <h4 className="mt-4 text-sm font-semibold text-surface-100">{disease.name}</h4>
      <p className="mt-1 text-xs text-surface-400 line-clamp-2">{disease.description}</p>

      <div className="mt-4 space-y-2.5 border-t border-surface-800 pt-4">
        <div className="flex items-center gap-2 text-xs text-surface-400">
          <Users size={14} className="text-primary-400" />
          <span className="text-surface-300">{disease.prevalence}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-surface-400">
          <Dna size={14} className="text-accent-400" />
          <span className="text-surface-300">{disease.geneMutations.slice(0, 3).join(', ')}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-surface-400">
          <Pill size={14} />
          <span className="text-surface-300">{disease.drugsInPipeline} drugs in pipeline</span>
        </div>
      </div>
    </div>
  )
}
