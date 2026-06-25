import { useState, useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { container, item } from '@/lib/variants'
import { useReportStore } from '@/stores/report-store'
import type { ReportSection } from '@/models/report'

interface SectionDef {
  id: string
  num: string
  title: string
  status: 'done' | 'ai_draft' | 'wait' | 'stub'
  wordCount: number
}

interface ContentBlock {
  text: string
  figures: { label: string }[]
  tables: { label: string }[]
  citations: { text: string; doi: string }[]
}

const defaultSections: SectionDef[] = [
  { id: 'exec-summary', num: '1.', title: 'Executive Summary', status: 'ai_draft', wordCount: 0 },
  { id: 'disease-overview', num: '2.', title: 'Disease Overview', status: 'done', wordCount: 0 },
  { id: 'target-analysis', num: '3.', title: 'Target Protein Analysis', status: 'ai_draft', wordCount: 0 },
  { id: 'structural-analysis', num: '4.', title: 'Structural Analysis', status: 'wait', wordCount: 0 },
  { id: 'drug-candidate', num: '5.', title: 'Drug Candidate Analysis', status: 'ai_draft', wordCount: 0 },
  { id: 'literature', num: '6.', title: 'Literature Intelligence', status: 'done', wordCount: 0 },
  { id: 'research-evidence', num: '7.', title: 'Research Evidence', status: 'wait', wordCount: 0 },
  { id: 'ai-recommendations', num: '8.', title: 'AI Recommendations', status: 'stub', wordCount: 0 },
  { id: 'references', num: '9.', title: 'References', status: 'stub', wordCount: 0 },
]

function storeStatusToDisplay(status: string): SectionDef['status'] {
  if (status === 'completed') return 'done'
  if (status === 'ai_draft') return 'ai_draft'
  if (status === 'not_started') return 'stub'
  return 'wait'
}

function toContentBlock(section: ReportSection): ContentBlock {
  return {
    text: section.content,
    figures: section.figures.map((f) => ({ label: f.label })),
    tables: [],
    citations: section.citations.map((c) => ({ text: c.text, doi: c.doi ?? '' })),
  }
}

const hardcodedContent: Record<string, ContentBlock> = {
  'exec-summary': {
    text: 'This report presents an AI-guided virtual screening campaign targeting the EGFR T790M mutant in non-small cell lung cancer (NSCLC). A library of 12,400 compounds was screened against the T790M mutant kinase domain using a deep learning pharmacophore model integrated with molecular docking. Five top candidates were identified, with BIO-7823 showing the most favorable binding affinity (−9.8 kcal/mol), drug-like physicochemical properties, and a novel binding mode that exploits the T790M-induced hydrophobic pocket.',
    figures: [{ label: 'Fig 1: Screening workflow pipeline' }, { label: 'Table 1: Top 5 candidate summary' }],
    tables: [],
    citations: [
      { text: 'Park et al., J. Med. Chem. 2026', doi: '10.1021/acs.jmedchem.6c00123' },
      { text: 'Martinez et al., Cell 2026', doi: '10.1016/j.cell.2026.03.045' },
    ],
  },
  'disease-overview': {
    text: 'Non-small cell lung cancer (NSCLC) accounts for approximately 85% of all lung cancer diagnoses worldwide, with an estimated 1.8 million new cases annually. EGFR mutations are present in 10–15% of Caucasian patients and 40–60% of Asian patients with NSCLC. The T790M gatekeeper mutation in exon 20 is the most common acquired resistance mechanism to first-generation tyrosine kinase inhibitors (TKIs), occurring in approximately 60% of resistant cases.',
    figures: [{ label: 'Fig 2: EGFR mutation frequency by population' }, { label: 'Table 2: NSCLC staging and survival rates' }],
    tables: [],
    citations: [
      { text: 'WHO Global Cancer Report 2025', doi: '10.1002/ijc.34567' },
      { text: 'Kobayashi et al., NEJM 2005', doi: '10.1056/NEJMoa044238' },
    ],
  },
  'target-analysis': {
    text: 'The EGFR tyrosine kinase domain (residues 688–957) comprises an N-terminal lobe (β-sheets) and a C-terminal lobe (α-helices) connected by a hinge region. The T790M mutation introduces a bulky methionine side chain that creates a stereic clash with first-generation TKI binding while simultaneously increasing ATP affinity. Virtual screening against the T790M mutant structure (PDB: 1M17) identified 142 high-confidence hits from an initial library of 12,400 compounds.',
    figures: [{ label: 'Fig 3: EGFR kinase domain structure with T790M highlighted' }, { label: 'Table 3: Docking scores by binding pose' }],
    tables: [],
    citations: [{ text: 'Yun et al., Cancer Cell 2008', doi: '10.1016/j.ccr.2008.08.014' }],
  },
  'structural-analysis': { text: '', figures: [], tables: [], citations: [] },
  'drug-candidate': {
    text: 'BIO-7823 (C₂₈H₂₆FN₅O₂, MW 482.5 Da) is a quinazoline-4-amine derivative identified as the top hit from the AI-guided virtual screening campaign. The compound exhibits favorable drug-like properties: calculated logP of 2.8, 2 hydrogen bond donors, 6 hydrogen bond acceptors, and a topological polar surface area of 82.4 Å². Lipinski\'s rule of five criteria are satisfied with zero violations.',
    figures: [{ label: 'Fig 4: BIO-7823 2D structure with key interactions' }, { label: 'Fig 5: Docking pose in EGFR T790M' }, { label: 'Table 4: Full physicochemical property profile' }, { label: 'Table 5: ADMET prediction results' }],
    tables: [],
    citations: [{ text: 'Lipinski et al., Adv. Drug Deliv. Rev. 2001', doi: '10.1016/S0169-409X(00)00129-0' }],
  },
  'literature': {
    text: 'A systematic literature search identified 47 relevant publications on EGFR T790M inhibition. Three highly relevant papers (similarity score >80%) describe quinazoline-based inhibitors with in vitro activity against T790M-positive cell lines.',
    figures: [{ label: 'Fig 6: Literature relevance distribution' }, { label: 'Table 6: Key literature summary with similarity scores' }],
    tables: [],
    citations: [
      { text: 'Park et al., J. Med. Chem. 2026', doi: '10.1021/acs.jmedchem.6c00123' },
      { text: 'Richardson et al., Nat. Commun. 2026', doi: '10.1038/s41467-026-08912-3' },
      { text: 'Martinez et al., Cell 2026', doi: '10.1016/j.cell.2026.03.045' },
    ],
  },
  'research-evidence': { text: '', figures: [], tables: [], citations: [] },
  'ai-recommendations': { text: '', figures: [], tables: [], citations: [] },
  'references': { text: '', figures: [], tables: [], citations: [] },
}

const statusIcon: Record<string, string> = {
  done: '✓',
  ai_draft: '✦',
  wait: '○',
  stub: '·',
}

const statusLabel: Record<string, string> = {
  done: 'Complete',
  ai_draft: 'AI Draft',
  wait: 'Pending',
  stub: 'Not started',
}

const aiSuggestions = [
  {
    icon: '✎',
    title: 'Add epidemiological context',
    text: 'Include global NSCLC incidence trends and EGFR mutation prevalence by ethnicity to establish clinical relevance in the opening paragraph.',
    action: 'Apply suggestion',
  },
  {
    icon: '📖',
    title: 'Cite structural evidence',
    text: 'The T790M binding mode description would benefit from citing the cryo-EM structure by Richardson et al. (Nat. Commun. 2026).',
    action: 'Add citation',
  },
  {
    icon: '📊',
    title: 'Include figure',
    text: 'Consider adding a binding mode comparison figure showing BIO-7823 docked vs. osimertinib to highlight the novel interaction pattern.',
    action: 'Insert figure',
  },
  {
    icon: '📋',
    title: 'Add comparison table',
    text: 'A table comparing BIO-7823 ADMET properties against osimertinib, gefitinib, and erlotinib would strengthen the drug candidate section.',
    action: 'Insert table',
  },
  {
    icon: '✍',
    title: 'Rephrase for clarity',
    text: '"The compound exhibits" → "BIO-7823 exhibits" for subject specificity and improved scientific precision.',
    action: 'Apply edit',
  },
]

const missingCitations = [
  { text: 'EGFR T790M resistance mechanism — Kobayashi et al., NEJM 2005', doi: '10.1056/NEJMoa044238', relevance: 96 },
  { text: 'Osimertinib clinical trial data — Mok et al., NEJM 2017', doi: '10.1056/NEJMoa1612674', relevance: 91 },
  { text: 'Quinazoline SAR for EGFR inhibition — Bridges et al., J. Med. Chem. 1996', doi: '10.1021/jm9602725', relevance: 84 },
]

const suggestedFigures = [
  { label: 'Binding mode comparison', desc: 'BIO-7823 vs osimertinib in T790M pocket', source: 'Mol* snapshot' },
  { label: 'Docking score distribution', desc: 'Histogram of 142 hit compounds', source: 'Workspace data' },
  { label: 'ADMET radar chart', desc: 'Multi-parameter optimization profile', source: 'Drug analysis' },
]

const suggestedTables = [
  { label: 'Compound property comparison', desc: 'Top 5 candidates vs approved drugs', rows: '6 rows × 8 cols' },
  { label: 'Literature evidence matrix', desc: 'Study types, outcomes, relevance scores', rows: '12 rows × 5 cols' },
]

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    done: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    ai_draft: 'text-accent-primary bg-accent-primary-dim border-accent-primary/20',
    wait: 'text-text-tertiary bg-card-600 border-border-600',
    stub: 'text-text-tertiary/50 bg-transparent border-transparent',
  }
  return (
    <span className={`text-[9px] px-1.5 py-0.5 rounded border font-medium ${colors[status] ?? colors.wait}`}>
      {statusLabel[status]}
    </span>
  )
}

function ExportButton({ label, icon, primary }: { label: string; icon: string; primary?: boolean }) {
  return (
    <button
      className={`h-8 px-3 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary ${
        primary
          ?           'bg-accent-primary text-black hover:bg-accent-primary-hover shadow-sm'
          : 'bg-card-600 border border-border-600 text-text-secondary hover:bg-card-500 hover:text-text-primary'
      }`}
    >
      <span>{icon}</span>
      {label}
    </button>
  )
}

export function ReportGenerator() {
  const { reportId } = useParams<{ reportId: string }>()
  const loadReport = useReportStore((s) => s.loadReport)
  const fetchFromBackend = useReportStore((s) => s.fetchFromBackend)
  const storeSections = useReportStore((s) => s.sections)
  const workspaceContext = useReportStore((s) => s.workspaceContext)
  const [backendLoading, setBackendLoading] = useState(false)

  useEffect(() => {
    if (!reportId) return
    loadReport(reportId)
    if (storeSections.length === 0 && !backendLoading) {
      setBackendLoading(true)
      fetchFromBackend(reportId).catch(() => {
        // backend unavailable — hardcoded fallback
      }).finally(() => {
        setBackendLoading(false)
      })
    }
  }, [reportId]) // eslint-disable-line react-hooks/exhaustive-deps

  const sections: SectionDef[] = useMemo(() => {
    if (storeSections.length > 0) {
      return storeSections.map((s, i) => ({
        id: s.id,
        num: `${i + 1}.`,
        title: s.title,
        status: storeStatusToDisplay(s.status),
        wordCount: s.wordCount,
      }))
    }
    return defaultSections
  }, [storeSections])

  const sectionContent: Record<string, ContentBlock> = useMemo(() => {
    if (storeSections.length > 0) {
      const map: Record<string, ContentBlock> = {}
      storeSections.forEach((s) => {
        map[s.id] = toContentBlock(s)
      })
      return map
    }
    return hardcodedContent
  }, [storeSections])

  const [activeSectionId, setActiveSectionId] = useState(sections[0]?.id ?? 'exec-summary')
  const [editorText, setEditorText] = useState(sectionContent[activeSectionId]?.text ?? '')
  const [showSuggestions, setShowSuggestions] = useState(true)

  useEffect(() => {
    const storeSec = storeSections.find((s) => s.id === activeSectionId)
    if (storeSec && storeSec.content && !editorText) {
      setEditorText(storeSec.content)
    }
  }, [storeSections])

  const activeSection = sections.find((s) => s.id === activeSectionId) ?? sections[0]
  const content = sectionContent[activeSectionId] ?? { text: '', figures: [], tables: [], citations: [] }

  const handleSectionClick = (section: SectionDef) => {
    setActiveSectionId(section.id)
    setEditorText(sectionContent[section.id]?.text ?? '')
  }

  const completedCount = sections.filter((s) => s.status === 'done').length
  const aiDraftCount = sections.filter((s) => s.status === 'ai_draft').length
  const progress = Math.round(((completedCount + aiDraftCount) / sections.length) * 100)

  return (
    <div className="h-full flex flex-col bg-deep-900">
      <div className="shrink-0 px-8 pt-5 pb-4 border-b border-border-600 bg-deep-900/80 backdrop-blur-sm">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-base font-bold text-text-primary">
              {workspaceContext
                ? `AI-Guided ${workspaceContext.objective} Report — ${workspaceContext.disease}`
                : 'AI-Guided Virtual Screening Report — EGFR T790M NSCLC'}
            </h1>
            <p className="text-xs text-text-tertiary mt-0.5">
              Report {reportId?.slice(0, 8) ?? 'RPT-2026-001'} · Last updated Apr 16, 2026, 14:32 UTC
            </p>
            {workspaceContext && (
              <div className="flex gap-2 mt-2 flex-wrap" role="list" aria-label="Report context tags">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-emerald-500/30 text-emerald-400 bg-emerald-500/10" role="listitem">Disease: {workspaceContext.disease}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-blue-500/30 text-blue-400 bg-blue-500/10" role="listitem">Objective: {workspaceContext.objective}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-purple-500/30 text-purple-400 bg-purple-500/10" role="listitem">Targets: {workspaceContext.targetProteins.length} proteins</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-amber-500/30 text-amber-400 bg-amber-500/10" role="listitem">Candidates: {workspaceContext.drugCandidates.length} compounds</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <ExportButton label="PDF" icon="📄" />
            <ExportButton label="HTML" icon="🌐" />
            <ExportButton label="Markdown" icon="📝" />
            <div className="w-px h-6 bg-border-600 mx-0.5" />
            <ExportButton label="Generate Full Report" icon="⚡" primary />
          </div>
        </div>
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-2 text-xs text-text-tertiary">
            <span className="text-emerald-400 font-semibold">{completedCount}</span> complete
            <span className="mx-1">·</span>
            <span className="text-accent-primary font-semibold">{aiDraftCount}</span> AI drafts
            <span className="mx-1">·</span>
            <span>{sections.length - completedCount - aiDraftCount} remaining</span>
          </div>
          <div className="flex-1 max-w-xs">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-card-600 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-accent-primary to-cyan-500"
                />
              </div>
              <span className="text-[11px] font-mono text-text-tertiary shrink-0">{progress}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        <nav className="hidden md:flex flex-col w-56 shrink-0 border-r border-border-600 bg-deep-950 p-4 overflow-y-auto scrollbar-thin" aria-label="Report sections">
          <h2 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-3 px-2">Sections</h2>
          <motion.div variants={container} initial="hidden" animate="show" className="space-y-0.5 flex-1">
            {sections.map((sec) => {
              const isActive = sec.id === activeSectionId
              return (
                <motion.button
                  key={sec.id}
                  variants={item}
                  onClick={() => handleSectionClick(sec)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary ${
                    isActive
                      ? 'bg-accent-primary-dim/40 text-accent-primary border-l-2 border-accent-primary'
                      : 'text-text-secondary hover:bg-card-600 hover:text-text-primary border-l-2 border-transparent'
                  }`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span className={`font-mono text-[11px] font-semibold w-5 shrink-0 ${isActive ? 'text-accent-primary' : 'text-text-tertiary'}`}>
                    {sec.num}
                  </span>
                  <span className="flex-1 truncate">{sec.title}</span>
                  <span className={`text-[10px] ${
                    sec.status === 'done' ? 'text-emerald-400' :
                    sec.status === 'ai_draft' ? 'text-accent-primary' :
                    'text-text-tertiary/40'
                  }`}>
                    {statusIcon[sec.status]}
                  </span>
                </motion.button>
              )
            })}
          </motion.div>
          <div className="mt-auto pt-3 border-t border-border-600">
            <div className="px-2 space-y-1">
              <div className="flex items-center gap-2 text-[10px] text-text-tertiary">
                <span className="text-emerald-400">✓</span> Complete
                <span className="text-accent-primary ml-2">✦</span> AI Draft
              </div>
              <div className="flex items-center gap-2 text-[10px] text-text-tertiary">
                <span className="opacity-40">○</span> Pending
                <span className="opacity-40 ml-2">·</span> Not started
              </div>
            </div>
          </div>
        </nav>

        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto scrollbar-thin">
          <div className="flex items-center gap-1 px-6 py-2.5 bg-surface-700 border-b border-border-600 shrink-0 flex-wrap">
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary" aria-label="Bold">B</button>
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 italic transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary" aria-label="Italic">I</button>
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary" aria-label="Underline">U</button>
            <span className="w-px h-5 bg-border-600 mx-1" />
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary">H1</button>
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary">H2</button>
            <span className="w-px h-5 bg-border-600 mx-1" />
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary">Cite</button>
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary">Figure</button>
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary">Table</button>
            <span className="flex-1" />
            <span className="text-[10px] text-text-tertiary mr-2 font-mono">
              {activeSection.wordCount > 0 ? `${activeSection.wordCount} words` : ''}
            </span>
            <button className="px-3 py-1 rounded text-xs bg-accent-primary-dim text-accent-primary font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary">
              ✦ AI Write
            </button>
            <button className="px-2 py-1 rounded text-xs text-text-tertiary hover:text-text-primary hover:bg-card-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary">
              Polish
            </button>
          </div>

          <div className="flex-1 px-6 py-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSectionId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-sm font-bold text-text-primary">
                    Section {activeSection.num} {activeSection.title}
                  </h2>
                  <StatusBadge status={activeSection.status} />
                </div>

                <textarea
                  value={editorText}
                  onChange={(e) => setEditorText(e.target.value)}
                  className="w-full min-h-[180px] bg-card-600 border border-border-600 rounded-lg p-4 text-sm text-text-secondary leading-relaxed resize-none outline-none font-sans focus:border-accent-primary/30 focus:ring-1 focus:ring-accent-primary/20 transition-colors"
                  placeholder={activeSection.status === 'stub' || activeSection.status === 'wait' ? 'This section has not been generated yet. Click "✦ AI Write" to create a draft.' : 'Start writing...'}
                  aria-label={`Section ${activeSection.num} ${activeSection.title} editor`}
                />

                {content && (content.figures.length > 0 || content.tables.length > 0 || content.citations.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mt-4 space-y-3"
                  >
                    {content.figures.length > 0 && (
                      <div>
                        <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-2">Figures</h3>
                        <div className="flex gap-3 flex-wrap">
                          {content.figures.map((fig, i) => (
                            <div key={i} className="w-36 h-24 bg-deep-900 border border-border-600/50 rounded-lg flex items-center justify-center text-[10px] text-text-tertiary cursor-pointer hover:border-accent-primary/30 hover:bg-card-600 transition-colors group">
                              <div className="text-center">
                                <div className="text-lg opacity-30 group-hover:opacity-50 transition-opacity">📊</div>
                                <div className="mt-1 font-medium">{fig.label}</div>
                              </div>
                            </div>
                          ))}
                          <div className="w-36 h-24 bg-deep-900 border border-dashed border-border-600/40 rounded-lg flex items-center justify-center text-[10px] text-text-tertiary cursor-pointer hover:border-accent-primary/30 hover:bg-card-600 transition-colors group">
                            <div className="text-center">
                              <div className="text-lg opacity-30 group-hover:opacity-50 transition-opacity">+</div>
                              <div className="mt-1">Add figure</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    {content.tables.length > 0 && (
                      <div>
                        <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-2">Tables</h3>
                        <div className="flex gap-3 flex-wrap">
                          {content.tables.map((tbl, i) => (
                            <div key={i} className="w-48 h-20 bg-deep-900 border border-border-600/50 rounded-lg flex items-center justify-center text-[10px] text-text-tertiary cursor-pointer hover:border-accent-primary/30 hover:bg-card-600 transition-colors group">
                              <div className="text-center">
                                <div className="text-lg opacity-30 group-hover:opacity-50 transition-opacity">📋</div>
                                <div className="mt-1 font-medium">{tbl.label}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {content.citations.length > 0 && (
                      <div>
                        <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-2">References</h3>
                        <div className="bg-deep-900 border border-border-600/50 rounded-lg p-3 space-y-1.5">
                          {content.citations.map((cit, i) => (
                            <div key={i} className="flex items-center gap-2 text-[11px] text-text-secondary">
                              <span className="text-text-tertiary font-mono">[{i + 1}]</span>
                              <span className="flex-1">{cit.text}</span>
                              <span className="text-[9px] text-text-tertiary font-mono">{cit.doi}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <aside className="hidden xl:flex flex-col w-72 shrink-0 border-l border-border-600 bg-deep-950 overflow-y-auto scrollbar-thin">
          <div className="p-4 border-b border-border-600">
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">AI Writing Assistant</h2>
              <button
                onClick={() => setShowSuggestions(!showSuggestions)}
                className="text-[10px] text-text-tertiary hover:text-text-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded"
              >
                {showSuggestions ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showSuggestions && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 space-y-3 p-4"
              >
                <div className="bg-card-600 border border-border-600 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs">✎</span>
                    <h3 className="text-[11px] font-semibold text-text-primary">Suggested Improvements</h3>
                    <span className="ml-auto text-[10px] text-accent-primary font-medium">{aiSuggestions.length}</span>
                  </div>
                  <div className="space-y-2">
                    {aiSuggestions.slice(0, 3).map((s, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="p-2 rounded bg-deep-900/50 border border-border-600/30"
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-xs shrink-0 mt-0.5">{s.icon}</span>
                          <div>
                            <div className="text-[11px] font-medium text-text-primary">{s.title}</div>
                            <div className="text-[10px] text-text-tertiary mt-0.5 leading-relaxed">{s.text}</div>
                            <button className="text-[10px] text-accent-primary font-medium mt-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">
                              {s.action} →
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="bg-card-600 border border-border-600 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs">📖</span>
                    <h3 className="text-[11px] font-semibold text-text-primary">Missing Citations</h3>
                    <span className="ml-auto text-[10px] text-amber-400 font-medium">{missingCitations.length}</span>
                  </div>
                  <div className="space-y-1.5">
                    {missingCitations.map((c, i) => (
                      <div key={i} className="flex items-start gap-2 py-1.5 border-b border-border-600/50 last:border-b-0">
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] text-text-secondary leading-relaxed">{c.text}</div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="flex-1 h-1 bg-card-600 rounded-full overflow-hidden max-w-[60px]">
                              <div className="h-full rounded-full bg-amber-500" style={{ width: `${c.relevance}%` }} />
                            </div>
                            <span className="text-[9px] text-text-tertiary">{c.relevance}% match</span>
                          </div>
                        </div>
                        <button className="text-[10px] text-accent-primary shrink-0 mt-0.5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">+</button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card-600 border border-border-600 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs">📊</span>
                    <h3 className="text-[11px] font-semibold text-text-primary">Suggested Figures</h3>
                    <span className="ml-auto text-[10px] text-accent-primary font-medium">{suggestedFigures.length}</span>
                  </div>
                  <div className="space-y-1.5">
                    {suggestedFigures.map((f, i) => (
                      <div key={i} className="flex items-start gap-2 py-1.5 border-b border-border-600/50 last:border-b-0">
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-medium text-text-primary">{f.label}</div>
                          <div className="text-[9px] text-text-tertiary">{f.desc}</div>
                          <span className="text-[9px] text-text-tertiary/60">{f.source}</span>
                        </div>
                        <button className="text-[10px] text-accent-primary shrink-0 mt-0.5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">+</button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card-600 border border-border-600 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs">📋</span>
                    <h3 className="text-[11px] font-semibold text-text-primary">Suggested Tables</h3>
                    <span className="ml-auto text-[10px] text-accent-primary font-medium">{suggestedTables.length}</span>
                  </div>
                  <div className="space-y-1.5">
                    {suggestedTables.map((t, i) => (
                      <div key={i} className="flex items-start gap-2 py-1.5 border-b border-border-600/50 last:border-b-0">
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-medium text-text-primary">{t.label}</div>
                          <div className="text-[9px] text-text-tertiary">{t.desc}</div>
                          <span className="text-[9px] text-text-tertiary/60">{t.rows}</span>
                        </div>
                        <button className="text-[10px] text-accent-primary shrink-0 mt-0.5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded">+</button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card-600 border border-border-600 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs">📈</span>
                    <h3 className="text-[11px] font-semibold text-text-primary">Writing Quality</h3>
                  </div>
                  <div className="text-center mb-3">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.5, type: 'spring', stiffness: 150 }}
                      className="w-14 h-14 rounded-full bg-gradient-to-br from-accent-primary to-cyan-500 flex items-center justify-center mx-auto shadow-lg shadow-accent-primary/20"
                    >
                      <span className="text-lg font-bold text-black">76</span>
                    </motion.div>
                    <div className="text-[10px] text-text-tertiary mt-1">/ 100</div>
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { label: 'Clarity', value: 82, color: 'bg-emerald-400' },
                      { label: 'Structure', value: 78, color: 'bg-blue-400' },
                      { label: 'Precision', value: 74, color: 'bg-accent-primary' },
                      { label: 'Completeness', value: 65, color: 'bg-amber-400' },
                    ].map((metric) => (
                      <div key={metric.label}>
                        <div className="flex items-center justify-between text-[10px] mb-0.5">
                          <span className="text-text-secondary">{metric.label}</span>
                          <span className="text-text-tertiary font-mono">{metric.value}%</span>
                        </div>
                        <div className="w-full h-1 bg-card-600 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${metric.value}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className={`h-full rounded-full ${metric.color}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  )
}
