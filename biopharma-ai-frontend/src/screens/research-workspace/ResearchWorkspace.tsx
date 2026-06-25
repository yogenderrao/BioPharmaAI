import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSessionStore } from '@/stores/session-store'
import { useReportStore } from '@/stores/report-store'
import { container, item } from '@/lib/variants'
import { fetchWorkspace } from '@/api/research'
import type { WorkspaceContextResponse } from '@/api/research'

function ProgressBar({ value, color }: { value: number; color?: string }) {
  return (
    <div className="w-full h-1.5 bg-card-600 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className={`h-full rounded-full ${color ?? 'bg-gradient-to-r from-accent-primary to-cyan-500'}`}
      />
    </div>
  )
}

function ScoreCircle({ value, label, color }: { value: number; label: string; color?: string }) {
  const r = 28
  const circumference = 2 * Math.PI * r
  const offset = circumference - (value / 100) * circumference
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-16 h-16">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
          <motion.circle
            cx="32" cy="32" r={r}
            fill="none"
            stroke={color ?? '#14b8a6'}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-text-primary">{value}%</span>
        </div>
      </div>
      <span className="text-[10px] text-text-tertiary uppercase tracking-wider text-center">{label}</span>
    </div>
  )
}

export function ResearchWorkspace() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const loadSession = useSessionStore((s) => s.loadSession)
  const createReport = useReportStore((s) => s.createReport)
  const updateReportStatus = useSessionStore((s) => s.updateReportStatus)

  const [workspace, setWorkspace] = useState<WorkspaceContextResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!sessionId) return
    loadSession(sessionId)

    let cancelled = false
    setLoading(true)
    setError(null)

    fetchWorkspace(sessionId)
      .then((data) => {
        if (!cancelled) {
          setWorkspace(data)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load workspace')
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [sessionId, loadSession])

  const handleGenerateReport = () => {
    if (!sessionId || !workspace) return
    const context = {
      disease: workspace.disease.name,
      objective: workspace.objective,
      targetProteins: workspace.target_rankings.map((t) => t.name),
      drugCandidates: workspace.target_rankings.map((t) => t.name),
      description: workspace.disease.description,
    }
    const reportId = createReport(sessionId, context)
    updateReportStatus(sessionId, 'draft')
    navigate(`/report/${reportId}`)
  }

  if (loading) {
    return (
      <div className="h-full flex flex-col bg-deep-900 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-text-tertiary">
          <motion.span
            className="w-2 h-2 rounded-full bg-accent-primary inline-block"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.span
            className="w-2 h-2 rounded-full bg-accent-primary inline-block"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
          />
          <motion.span
            className="w-2 h-2 rounded-full bg-accent-primary inline-block"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          />
          Loading workspace...
        </div>
      </div>
    )
  }

  if (error || !workspace) {
    return (
      <div className="h-full flex flex-col bg-deep-900 items-center justify-center">
        <div className="text-center space-y-4">
          <span className="text-4xl block opacity-40">⚠️</span>
          <p className="text-sm text-text-tertiary">{error ?? 'Workspace data not available'}</p>
        </div>
      </div>
    )
  }

  const { disease, target_rankings: targetRankings, drug_candidate: drugData } = workspace

  return (
    <div className="h-full flex flex-col bg-deep-900 overflow-y-auto scrollbar-thin">
      <div className="shrink-0 px-8 pt-6 pb-4 border-b border-border-600 bg-deep-900/80 backdrop-blur-sm">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-base font-bold text-text-primary">
              AI-Guided {workspace.analysis} — {disease.name}
            </h1>
            <p className="text-xs text-text-tertiary mt-0.5">
              Session {sessionId?.slice(0, 8) ?? 'RSA-2026'}{' '}
              <span className="mx-1.5">·</span> Created {new Date(workspace.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button className="h-8 px-4 rounded-lg bg-accent-primary text-black text-xs font-bold hover:bg-accent-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary">
              ▶ Run Analysis
            </button>
            <button
              onClick={handleGenerateReport}
              className="h-8 px-4 rounded-lg bg-card-600 border border-border-600 text-text-primary text-xs font-bold hover:bg-card-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
            >
              📋 Generate Report
            </button>
          </div>
        </div>
        <div className="flex gap-2 mt-3 flex-wrap" role="list" aria-label="Research context tags">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-emerald-500/30 text-emerald-400 bg-emerald-500/10" role="listitem">Disease: {disease.name}</span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-blue-500/30 text-blue-400 bg-blue-500/10" role="listitem">Objective: {workspace.objective}</span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-purple-500/30 text-purple-400 bg-purple-500/10" role="listitem">Analysis: {workspace.analysis}</span>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-amber-500/30 text-amber-400 bg-amber-500/10" role="listitem">Sources: {workspace.sources.join(', ')}</span>
        </div>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex-1 p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-4 auto-rows-max"
      >
        <motion.div variants={item} className="bg-card-600 border border-border-600 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">Disease Overview</h2>
            <button className="text-[11px] text-accent-primary font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">View details</button>
          </div>
          <h3 className="text-sm font-bold text-text-primary mb-2">{disease.name}</h3>
          <p className="text-xs text-text-secondary leading-relaxed mb-4">{disease.description}</p>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {disease.stats.map((stat) => (
              <div key={stat.label} className="text-center p-2.5 bg-deep-900 rounded-lg border border-border-600/50">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="text-lg font-bold text-accent-primary"
                >
                  {stat.value}
                </motion.div>
                <div className="text-[9px] text-text-tertiary uppercase tracking-wider mt-0.5 leading-tight">{stat.label}</div>
              </div>
            ))}
          </div>
          <div>
            <h4 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-2">Relevant Pathways</h4>
            <div className="flex flex-wrap gap-1.5">
              {disease.pathways.map((pw) => (
                <span key={pw} className="px-2 py-0.5 rounded text-[10px] font-mono bg-accent-primary-dim/40 text-accent-primary border border-accent-primary/15">
                  {pw}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-card-600 border border-border-600 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">Target Protein Ranking</h2>
            <button className="text-[11px] text-accent-primary font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">Configure</button>
          </div>
          <div className="space-y-1.5">
            {targetRankings.map((c) => (
              <div
                key={c.rank}
                className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary ${
                  c.rank === 1
                    ? 'border-accent-primary/50 bg-accent-primary-dim/20'
                    : 'border-border-600 hover:border-border-500 hover:bg-card-500'
                }`}
                tabIndex={0}
                role="button"
                aria-label={`${c.name}: confidence ${c.score}%, disease relevance ${c.disease_rel}%, druggability ${c.druggability}%`}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  c.rank <= 2
                    ? 'bg-accent-primary-dim text-accent-primary'
                    : 'bg-card-500 text-text-tertiary'
                }`}>
                  {c.rank}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-text-primary">{c.name}</div>
                  <div className="text-[11px] text-text-tertiary">{c.class_name} · MW {c.mw}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-center">
                    <div className="text-[11px] font-bold font-mono text-accent-primary">{c.score}%</div>
                    <div className="text-[8px] text-text-tertiary uppercase tracking-wider">Conf.</div>
                  </div>
                  <div className="w-px h-8 bg-border-600" />
                  <div className="text-center">
                    <div className="text-[11px] font-bold font-mono text-blue-400">{c.disease_rel}%</div>
                    <div className="text-[8px] text-text-tertiary uppercase tracking-wider">Disease</div>
                  </div>
                  <div className="w-px h-8 bg-border-600" />
                  <div className="text-center">
                    <div className="text-[11px] font-bold font-mono text-purple-400">{c.druggability}%</div>
                    <div className="text-[8px] text-text-tertiary uppercase tracking-wider">Drug.</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-3">
            <span className="text-[11px] text-text-tertiary">Showing top 5 of 142 hits</span>
            <button className="text-[11px] text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">View all →</button>
          </div>
        </motion.div>

        <motion.div variants={item} className="lg:col-span-2 bg-card-600 border border-border-600 rounded-xl overflow-hidden">
          <div className="aspect-[21/9] min-h-[320px] bg-[radial-gradient(ellipse_at_center,#0f1a2e,#060a14)] relative flex items-center justify-center group">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_40%,rgba(0,212,170,0.05),transparent_50%),radial-gradient(circle_at_65%_60%,rgba(59,130,246,0.04),transparent_40%)]" />
            <div className="text-center z-10 pointer-events-none">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="text-5xl opacity-15 mb-3"
              >
                🔬
              </motion.div>
              <div className="text-sm text-text-tertiary uppercase tracking-wider font-medium">Mol* 3D Viewer</div>
              <div className="text-xs text-text-tertiary opacity-60 mt-1">Interactive protein–ligand complex visualization</div>
              <div className="flex items-center justify-center gap-2 mt-3 pointer-events-auto flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-accent-primary/30 text-accent-primary bg-accent-primary-dim">{targetRankings[0]?.name ?? 'Target'}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-blue-500/30 text-blue-400 bg-blue-500/10">PDB: 1M17</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-purple-500/30 text-purple-400 bg-purple-500/10">{drugData.name} docked</span>
              </div>
            </div>
            <div className="absolute top-3 right-3 flex gap-1.5 z-20">
              <button className="w-8 h-8 rounded-lg bg-deep-900/80 border border-border-600 text-text-secondary flex items-center justify-center text-xs hover:bg-card-600 hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary" aria-label="Fullscreen">
                ⛶
              </button>
              <button className="w-8 h-8 rounded-lg bg-deep-900/80 border border-border-600 text-text-secondary flex items-center justify-center text-xs hover:bg-card-600 hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary" aria-label="Screenshot">
                📷
              </button>
              <button className="w-8 h-8 rounded-lg bg-deep-900/80 border border-border-600 text-text-secondary flex items-center justify-center text-xs hover:bg-card-600 hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary" aria-label="Reset view">
                ↻
              </button>
            </div>
            <div className="absolute bottom-3 left-3 flex gap-1.5 z-20">
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-black/50 border border-border-600 text-text-secondary">Ligand</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-black/50 border border-border-600 text-text-secondary">Cartoon</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-black/50 border border-border-600 text-text-secondary">Surface</span>
            </div>
          </div>
          <div className="px-5 py-3 border-t border-border-600 bg-deep-900/50 flex items-center justify-between flex-wrap gap-2">
            <div className="flex gap-4 text-[11px] text-text-tertiary">
              <span><span className="text-text-secondary font-medium">Resolution:</span> 2.8 Å</span>
              <span><span className="text-text-secondary font-medium">Chains:</span> A, B</span>
              <span><span className="text-text-secondary font-medium">Ligands:</span> 1 ({drugData.name})</span>
            </div>
            <span className="text-[10px] text-text-tertiary">PDB ID: 1M17 · Last updated Apr 2026</span>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-card-600 border border-border-600 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">Drug Candidate Analysis</h2>
            <button className="text-[11px] text-accent-primary font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">Compare all</button>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-accent-amber-dim text-accent-amber flex items-center justify-center font-bold text-base">1</div>
            <div>
              <div className="text-sm font-bold text-text-primary">{drugData.name}</div>
              <div className="text-[11px] text-text-tertiary font-mono">{drugData.formula}</div>
            </div>
          </div>
          <div className="space-y-2.5 mb-4">
            {drugData.properties.map((prop) => (
              <div key={prop.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-text-primary">{prop.name}</span>
                  <span className="text-[11px] font-mono text-text-secondary">{prop.value}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-card-600 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${prop.pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-accent-primary to-cyan-500"
                    />
                  </div>
                  <span className="text-[10px] text-text-tertiary w-14 text-right shrink-0">{prop.threshold}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-deep-900 rounded-lg p-3 border border-border-600/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-primary">Drug-likeness Score</span>
              <div className="flex items-center gap-2">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="w-24 h-2 bg-card-600 rounded-full overflow-hidden origin-left"
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${drugData.drug_likeness}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
                  />
                </motion.div>
                <span className="text-sm font-bold font-mono text-emerald-400">{drugData.drug_likeness}%</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            {drugData.tags.map((tag) => {
              const color = tag.startsWith('Lipinski')
                ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                : tag.startsWith('Lead')
                  ? 'border-blue-500/30 text-blue-400 bg-blue-500/10'
                  : 'border-amber-500/30 text-amber-400 bg-amber-500/10'
              return (
                <span key={tag} className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${color}`}>{tag}</span>
              )
            })}
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-card-600 border border-border-600 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">Literature Intelligence</h2>
            <button className="text-[11px] text-accent-primary font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">Search PubMed ↗</button>
          </div>
          <div className="space-y-3">
            {workspace.literature.map((lit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="py-2.5 border-b border-border-600 last:border-b-0"
              >
                <div className="text-xs font-semibold text-text-primary leading-relaxed">{lit.title}</div>
                <div className="text-[11px] text-text-tertiary mt-0.5">{lit.authors}</div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[11px] text-text-tertiary italic">{lit.journal}</span>
                  <div className="flex items-center gap-1.5 ml-auto shrink-0">
                    <span className="text-[10px] text-accent-primary font-medium">Rel: {lit.relevance}%</span>
                    <ProgressBar value={lit.relevance} color="bg-gradient-to-r from-accent-primary to-cyan-500" />
                  </div>
                </div>
                <div className="text-[11px] text-text-tertiary mt-1 leading-relaxed bg-deep-900 rounded px-2 py-1 border border-border-600/30">
                  <span className="text-text-secondary font-medium">Key finding: </span>{lit.key_finding}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-card-600 border border-border-600 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">AI Recommendations</h2>
            <button className="text-[11px] text-text-tertiary hover:text-text-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">Dismiss all</button>
          </div>
          <div className="space-y-2">
            {workspace.recommendations.map((rec, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex gap-3 p-3 rounded-lg bg-deep-900/50 border border-border-600/50 hover:border-border-500/50 transition-colors"
              >
                <span className="text-base shrink-0 mt-0.5">{rec.icon}</span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-text-primary">{rec.title}</div>
                  <div className="text-[11px] text-text-tertiary mt-0.5 leading-relaxed">{rec.text}</div>
                  <button className="text-[11px] text-accent-primary font-medium mt-1.5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">
                    {rec.action} →
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-card-600 border border-border-600 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">Research Evidence Score</h2>
            <span className="text-[10px] text-text-tertiary">Updated Apr 2026</span>
          </div>
          <div className="flex items-center justify-around mb-5">
            <ScoreCircle value={workspace.evidence.literature} label="Literature" color="#14b8a6" />
            <ScoreCircle value={workspace.evidence.structural} label="Structural" color="#3b82f6" />
            <ScoreCircle value={workspace.evidence.clinical} label="Clinical" color="#f59e0b" />
          </div>
          <div className="bg-deep-900 rounded-lg p-4 border border-border-600/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-text-primary">Overall Confidence</span>
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, type: 'spring', stiffness: 200 }}
                className="text-lg font-bold font-mono text-accent-primary"
              >
                {workspace.evidence.overall}%
              </motion.span>
            </div>
            <ProgressBar value={workspace.evidence.overall} color="bg-gradient-to-r from-accent-primary to-cyan-500" />
            <p className="text-[11px] text-text-tertiary mt-2 leading-relaxed">
              {workspace.evidence.summary}
            </p>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-card-600 border border-border-600 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">Protein–Drug Network</h2>
            <button className="text-[11px] text-accent-primary font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">Expand</button>
          </div>
          <div className="relative bg-deep-900 rounded-lg border border-border-600/50 overflow-hidden min-h-[200px]">
            <svg viewBox="0 0 400 200" className="w-full h-full" role="img" aria-label="Protein-drug network visualization">
              <defs>
                <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
                  <polygon points="0 0, 6 2, 0 4" fill="rgba(255,255,255,0.08)" />
                </marker>
              </defs>
              <line x1="40" y1="100" x2="160" y2="100" stroke="rgba(255,255,255,0.06)" strokeWidth="1" markerEnd="url(#arrowhead)" />
              <line x1="200" y1="80" x2="310" y2="60" stroke="rgba(255,255,255,0.06)" strokeWidth="1" markerEnd="url(#arrowhead)" />
              <line x1="200" y1="80" x2="310" y2="100" stroke="rgba(255,255,255,0.06)" strokeWidth="1" markerEnd="url(#arrowhead)" />
              <line x1="200" y1="120" x2="310" y2="140" stroke="rgba(255,255,255,0.06)" strokeWidth="1" markerEnd="url(#arrowhead)" />
              <line x1="200" y1="80" x2="350" y2="170" stroke="rgba(255,255,255,0.04)" strokeWidth="0.8" markerEnd="url(#arrowhead)" />
              <motion.circle cx="40" cy="100" r="24" fill="rgba(0,212,170,0.15)" stroke="#14b8a6" strokeWidth="1.5"
                animate={{ r: [24, 26, 24] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              />
              <text x="40" y="104" textAnchor="middle" fill="#14b8a6" fontSize="7" fontWeight="bold">{disease.name.startsWith('Non') ? 'NSCLC' : disease.name.split(' ').slice(0, 2).map(w => w[0]).join('')}</text>
              <circle cx="200" cy="80" r="18" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="1" />
              <text x="200" y="77" textAnchor="middle" fill="#3b82f6" fontSize="6">{targetRankings[0]?.name ?? 'T1'}</text>
              <text x="200" y="86" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="5">{targetRankings[1]?.name ?? 'T2'}</text>
              <circle cx="200" cy="120" r="18" fill="rgba(168,85,247,0.12)" stroke="#a855f7" strokeWidth="1" />
              <text x="200" y="117" textAnchor="middle" fill="#a855f7" fontSize="6">{targetRankings[2]?.name ?? 'T3'}</text>
              <text x="200" y="126" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="5">{targetRankings[3]?.name ?? 'T4'}</text>
              <circle cx="310" cy="60" r="14" fill="rgba(0,212,170,0.1)" stroke="#14b8a6" strokeWidth="0.8" />
              <text x="310" y="64" textAnchor="middle" fill="#14b8a6" fontSize="6">{targetRankings[0]?.name ?? 'BIO-1'}</text>
              <circle cx="310" cy="100" r="14" fill="rgba(245,158,11,0.1)" stroke="#f59e0b" strokeWidth="0.8" />
              <text x="310" y="104" textAnchor="middle" fill="#f59e0b" fontSize="6">{targetRankings[1]?.name ?? 'BIO-2'}</text>
              <circle cx="310" cy="140" r="14" fill="rgba(236,72,153,0.1)" stroke="#ec4899" strokeWidth="0.8" />
              <text x="310" y="144" textAnchor="middle" fill="#ec4899" fontSize="6">{targetRankings[2]?.name ?? 'BIO-3'}</text>
              <circle cx="350" cy="170" r="14" fill="rgba(251,146,60,0.1)" stroke="#fb923c" strokeWidth="0.8" />
              <text x="350" y="174" textAnchor="middle" fill="#fb923c" fontSize="6">{targetRankings[3]?.name ?? 'BIO-4'}</text>
            </svg>
          </div>
          <div className="flex items-center justify-center gap-4 mt-3 text-[10px] text-text-tertiary">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-primary inline-block" /> Disease</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> Proteins</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Drug Candidates</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}