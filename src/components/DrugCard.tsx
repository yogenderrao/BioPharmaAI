import { Pill, FlaskConical, Target, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import type { DrugCandidate } from '../types'

const phaseStyles: Record<string, string> = {
  discovery: 'bg-surface-700/50 text-surface-400 border-surface-700',
  preclinical: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  phase1: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  phase2: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  phase3: 'bg-accent-500/10 text-accent-400 border-accent-500/20',
}

const toxicityStyles: Record<string, string> = {
  low: 'bg-accent-500/10 text-accent-400',
  moderate: 'bg-amber-500/10 text-amber-400',
  high: 'bg-red-500/10 text-red-400',
}

interface DrugCardProps {
  drug: DrugCandidate
}

export default function DrugCard({ drug }: DrugCardProps) {
  return (
    <div className={`rounded-xl border p-5 transition-all hover:shadow-lg hover:shadow-black/5 ${
      drug.lipinskiPass
        ? 'border-surface-800 bg-surface-900 hover:border-surface-700'
        : 'border-red-500/20 bg-red-500/5 hover:border-red-500/40'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
          <Pill size={20} />
        </div>
        <span className={`rounded-md border px-2.5 py-0.5 text-xs font-medium capitalize ${phaseStyles[drug.phase]}`}>
          {drug.phase}
        </span>
      </div>

      <h4 className="mt-4 text-sm font-semibold text-surface-100">{drug.name}</h4>
      <div className="mt-1 flex items-center gap-2 text-xs text-surface-400">
        <span className="font-mono text-primary-400">{drug.molecularFormula}</span>
        <span>|</span>
        <span>{drug.molecularWeight} Da</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-surface-800 pt-4">
        <div className="flex items-center gap-2 text-xs text-surface-400">
          <Target size={13} className="text-primary-400" />
          <span className="text-surface-300">{drug.targetProtein}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-surface-400">
          <FlaskConical size={13} className="text-accent-400" />
          <span className="text-surface-300">{drug.bindingAffinity}</span>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-surface-800 bg-surface-850 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-surface-300">Lipinski Rule of Five</span>
          <span className={`flex items-center gap-1 text-xs font-medium ${
            drug.lipinskiPass ? 'text-accent-400' : 'text-red-400'
          }`}>
            {drug.lipinskiPass ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
            {drug.lipinskiViolations} violation{drug.lipinskiViolations !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-surface-400">MW {drug.molecularWeight > 500 ? '>' : '≤'} 500</span>
            <span className={drug.molecularWeight > 500 ? 'text-red-400' : 'text-surface-300'}>{drug.molecularWeight}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-surface-400">logP {drug.logP > 5 ? '>' : '≤'} 5</span>
            <span className={drug.logP > 5 ? 'text-red-400' : 'text-surface-300'}>{drug.logP}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-surface-400">HBD {drug.hBondDonors > 5 ? '>' : '≤'} 5</span>
            <span className={drug.hBondDonors > 5 ? 'text-red-400' : 'text-surface-300'}>{drug.hBondDonors}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-surface-400">HBA {drug.hBondAcceptors > 10 ? '>' : '≤'} 10</span>
            <span className={drug.hBondAcceptors > 10 ? 'text-red-400' : 'text-surface-300'}>{drug.hBondAcceptors}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-xs ${toxicityStyles[drug.toxicity]}`}>
          <AlertTriangle size={11} />
          {drug.toxicity} toxicity
        </span>
        <span className={`flex items-center gap-1 text-xs ${
          drug.status === 'active' ? 'text-accent-400' :
          drug.status === 'on-hold' ? 'text-amber-400' :
          drug.status === 'failed' ? 'text-red-400' : 'text-surface-400'
        }`}>
          <span className={`h-1.5 w-1.5 rounded-full ${
            drug.status === 'active' ? 'bg-accent-400' :
            drug.status === 'on-hold' ? 'bg-amber-400' :
            drug.status === 'failed' ? 'bg-red-400' : 'bg-surface-400'
          }`} />
          {drug.status}
        </span>
      </div>
    </div>
  )
}
