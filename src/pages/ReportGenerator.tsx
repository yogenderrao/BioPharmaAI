import { FileText, Plus, CheckCircle2, Clock } from 'lucide-react'
import { researchReports } from '../data/mockData'
import StatCard from '../components/StatCard'

const typeLabels: Record<string, string> = {
  'disease-analysis': 'Disease Analysis',
  'protein-review': 'Protein Review',
  'drug-screening': 'Drug Screening',
  'literature-review': 'Literature Review',
  'pipeline-summary': 'Pipeline Summary',
}

const typeStyles: Record<string, string> = {
  'disease-analysis': 'bg-red-500/10 text-red-400 border-red-500/20',
  'protein-review': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'drug-screening': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'literature-review': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'pipeline-summary': 'bg-accent-500/10 text-accent-400 border-accent-500/20',
}

export default function ReportGenerator() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-surface-100">Report Generator</h1>
          <p className="mt-1 text-sm text-surface-400">
            Create and manage research summaries and pipeline reports
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 transition-colors">
          <Plus size={16} />
          New Report
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={FileText} label="Total Reports" value={researchReports.length} />
        <StatCard icon={CheckCircle2} label="Final" value={researchReports.filter((r) => r.status === 'final').length} changeType="positive" change="published" />
        <StatCard icon={Clock} label="Draft" value={researchReports.filter((r) => r.status === 'draft').length} changeType="positive" change="in progress" />
      </div>

      <div className="space-y-4">
        {researchReports.map((report) => (
          <div key={report.id} className="rounded-xl border border-surface-800 bg-surface-900 p-5 transition-all hover:border-surface-700">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600/10 text-primary-400 mt-0.5">
                  <FileText size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-surface-100">{report.title}</h4>
                  <div className="mt-1 flex items-center gap-3 text-xs text-surface-400">
                    <span>{report.author}</span>
                    <span>{new Date(report.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-md border px-2.5 py-0.5 text-xs capitalize ${typeStyles[report.type]}`}>
                  {typeLabels[report.type]}
                </span>
                <span className={`rounded-md px-2.5 py-0.5 text-xs capitalize ${
                  report.status === 'final' ? 'bg-accent-500/10 text-accent-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {report.status}
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs text-surface-400 leading-relaxed">{report.summary}</p>
            <div className="mt-4 space-y-1.5">
              {report.keyFindings.map((finding, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-surface-300">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-primary-400" />
                  {finding}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
