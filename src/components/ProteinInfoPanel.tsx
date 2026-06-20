import { Dna, Ruler, Weight, Layers, AlertTriangle } from 'lucide-react'
import type { Protein } from '../types'

const structureStyles: Record<string, string> = {
  resolved: 'bg-accent-500/10 text-accent-400 border-accent-500/20',
  predicted: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  unknown: 'bg-surface-700/50 text-surface-400 border-surface-700',
}

interface ProteinInfoPanelProps {
  protein: Protein
}

export default function ProteinInfoPanel({ protein }: ProteinInfoPanelProps) {
  return (
    <div className="rounded-xl border border-surface-800 bg-surface-900 p-5 transition-all hover:border-surface-700">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
          <Dna size={20} />
        </div>
        <span className={`rounded-md border px-2.5 py-0.5 text-xs font-medium ${structureStyles[protein.structureStatus]}`}>
          {protein.structureStatus} structure
        </span>
      </div>

      <h4 className="mt-4 text-sm font-semibold text-surface-100">{protein.name}</h4>
      <div className="mt-1 flex items-center gap-2 text-xs text-surface-400">
        <span className="font-mono text-primary-400">{protein.uniprotId}</span>
        <span>|</span>
        <span>{protein.organism}</span>
      </div>
      <p className="mt-2 text-xs text-surface-400 leading-relaxed">{protein.function}</p>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-surface-800 pt-4">
        <div className="flex items-center gap-2 text-xs text-surface-400">
          <Ruler size={14} className="text-primary-400" />
          <span className="text-surface-300">{protein.length} aa</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-surface-400">
          <Weight size={14} className="text-accent-400" />
          <span className="text-surface-300">{protein.molecularWeight}</span>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center gap-1.5 mb-2 text-xs text-surface-400">
          <Layers size={13} />
          <span>Domains</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {protein.domains.map((d) => (
            <span key={d} className="rounded-md bg-surface-800 px-2 py-0.5 text-xs text-surface-300">
              {d}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center gap-1.5 mb-2 text-xs text-surface-400">
          <AlertTriangle size={13} />
          <span>Related Diseases</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {protein.relatedDiseases.map((d) => (
            <span key={d} className="rounded-md bg-red-500/10 px-2 py-0.5 text-xs text-red-400">
              {d}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
