import { useCallback, useRef, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useSessionStore } from '@/stores/session-store'
import { container, item } from '@/lib/variants'

const suggestedQuestions = [
  {
    icon: '🧬',
    label: 'Find drug targets for Alzheimer\'s disease',
    description: 'Identify novel therapeutic targets in neurodegenerative pathways',
  },
  {
    icon: '💊',
    label: 'Analyze EGFR inhibitors',
    description: 'Evaluate binding affinities and selectivity profiles',
  },
  {
    icon: '🔬',
    label: 'Compare breast cancer therapeutic targets',
    description: 'Cross-analyze HER2, ER, PR, and triple-negative targets',
  },
  {
    icon: '🧠',
    label: 'Explore Parkinson\'s disease pathways',
    description: 'Map protein interactions in dopaminergic signaling',
  },
] as const

const capabilities = [
  {
    icon: '🎯',
    title: 'Drug Target Discovery',
    description: 'Identify and validate novel biological targets using AI-driven analysis of genomic, proteomic, and pathway data.',
    gradient: 'from-emerald-500/20 to-emerald-500/5',
    border: 'border-emerald-500/20',
    accent: 'text-emerald-400',
  },
  {
    icon: '🔬',
    title: 'Protein Structure Analysis',
    description: 'Visualize and analyze 3D protein structures with Mol* integration, docking simulations, and binding site prediction.',
    gradient: 'from-blue-500/20 to-blue-500/5',
    border: 'border-blue-500/20',
    accent: 'text-blue-400',
  },
  {
    icon: '💊',
    title: 'Drug Candidate Evaluation',
    description: 'Score and rank compounds by binding affinity, ADMET properties, and drug-likeness with AI-accelerated screening.',
    gradient: 'from-purple-500/20 to-purple-500/5',
    border: 'border-purple-500/20',
    accent: 'text-purple-400',
  },
  {
    icon: '📚',
    title: 'Literature Intelligence',
    description: 'Stay current with AI-curated research papers, automated citation matching, and relevance scoring for your targets.',
    gradient: 'from-amber-500/20 to-amber-500/5',
    border: 'border-amber-500/20',
    accent: 'text-amber-400',
  },
  {
    icon: '📋',
    title: 'AI Research Reports',
    description: 'Generate comprehensive, publication-ready scientific reports with AI-assisted writing, figures, and citation management.',
    gradient: 'from-rose-500/20 to-rose-500/5',
    border: 'border-rose-500/20',
    accent: 'text-rose-400',
  },
] as const

const recentProjects = [
  {
    icon: '🎯',
    title: 'Novel Quinazoline Inhibitors for EGFR T790M',
    description: 'Virtual screening · 142 hits identified · Top score -9.8 kcal/mol',
    status: 'In Progress' as const,
    date: 'Updated 2 hours ago',
  },
  {
    icon: '🧬',
    title: 'BRD4-BD1 Selective Inhibitor Design',
    description: 'Molecular dynamics · 500 ns trajectory · Binding free energy calculated',
    status: 'Completed' as const,
    date: 'Completed 1 day ago',
  },
  {
    icon: '🔬',
    title: 'PD-1/PD-L1 Interface Hotspot Analysis',
    description: 'Protein-protein docking · 6 key binding hotspots identified',
    status: 'Needs Review' as const,
    date: 'Updated 3 days ago',
  },
  {
    icon: '💊',
    title: 'CYP3A4 Metabolic Stability Prediction',
    description: 'ADMET profiling · 28 analogs screened · 3 leads identified',
    status: 'Completed' as const,
    date: 'Completed 1 week ago',
  },
] as const

const cardItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] as const } },
}

export function AIResearchHome() {
  const navigate = useNavigate()
  const createSession = useSessionStore((s) => s.createSession)
  const inputRef = useRef<HTMLInputElement>(null)

  const startResearch = useCallback(
    (query: string) => {
      const q = query.trim()
      if (!q) {
        inputRef.current?.focus()
        return
      }
      const id = createSession(q)
      navigate(`/research/${id}`)
    },
    [createSession, navigate],
  )

  const handleSubmit = useCallback(
    (e?: FormEvent) => {
      e?.preventDefault()
      if (inputRef.current) startResearch(inputRef.current.value)
    },
    [startResearch],
  )

  const handleQuestionClick = useCallback(
    (question: string) => {
      const id = createSession(question)
      navigate(`/research/${id}`)
    },
    [createSession, navigate],
  )

  return (
    <motion.div
      className="min-h-full w-full"
      initial="hidden"
      animate="show"
      variants={container}
    >
      <div className="mx-auto max-w-[1200px] px-6 pb-16 pt-[72px]">
        <motion.section variants={item} className="text-center">
          <motion.h1
            className="text-5xl font-extrabold tracking-tight leading-[1.08] sm:text-6xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const }}
          >
            <span className="bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent">
              BioPharma
            </span>
            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              AI
            </span>
          </motion.h1>

          <motion.p
            className="mt-3 text-lg text-text-tertiary font-medium tracking-wide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.5 }}
          >
            AI-Powered Drug Discovery Research Assistant
          </motion.p>

          <motion.form
            onSubmit={handleSubmit}
            className="mx-auto mt-10 flex w-full max-w-[640px] items-center gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const }}
            role="search"
            aria-label="Research search"
          >
            <div className="relative flex-1">
              <span
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-text-tertiary select-none"
                aria-hidden="true"
              >
                🔍
              </span>
              <input
                ref={inputRef}
                type="text"
                placeholder="Describe your research question..."
                aria-label="Research query"
                className="h-[52px] w-full rounded-xl border border-border-600 bg-card-600 pl-11 pr-4 text-[15px] text-text-primary outline-none transition-all duration-300 placeholder:text-text-tertiary focus:border-accent-primary/40 focus:bg-card-500 focus:shadow-[0_0_0_1px_rgba(0,212,170,0.15),0_0_32px_rgba(0,212,170,0.06)] hover:border-border-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmit()
                }}
              />
            </div>
            <button
              type="submit"
              className="flex h-[52px] shrink-0 items-center gap-2 rounded-xl bg-accent-primary px-6 text-sm font-semibold text-black transition-all duration-300 hover:bg-accent-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-deep-900 active:scale-[0.97]"
            >
              <span>Start Research</span>
              <span aria-hidden="true" className="text-base">→</span>
            </button>
          </motion.form>

          <motion.p
            className="mt-3 text-xs text-text-tertiary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            Example: &ldquo;Find novel inhibitors for EGFR T790M mutant NSCLC&rdquo;
          </motion.p>
        </motion.section>

        <motion.div
          className="mx-auto mt-16 mb-12 h-px w-full max-w-[400px] bg-gradient-to-r from-transparent via-border-600 to-transparent"
          variants={item}
          aria-hidden="true"
        />

        <motion.section variants={item} className="mb-16">
          <motion.h2
            className="mb-6 text-center text-xs font-semibold uppercase tracking-wider text-text-tertiary"
            variants={item}
          >
            Suggested Research Questions
          </motion.h2>

          <motion.div
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            variants={container}
          >
            {suggestedQuestions.map((q) => (
              <motion.button
                key={q.label}
                variants={cardItem}
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleQuestionClick(q.label)}
                className="group flex flex-col items-start gap-2 rounded-xl border border-border-600 bg-card-600 p-5 text-left transition-all duration-300 hover:border-accent-primary/30 hover:bg-accent-primary-dim/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
                aria-label={`Research question: ${q.label}`}
              >
                <span className="text-xl" aria-hidden="true">{q.icon}</span>
                <span className="text-sm font-medium leading-snug text-text-primary transition-colors group-hover:text-accent-primary">
                  {q.label}
                </span>
                <span className="text-xs leading-relaxed text-text-tertiary">
                  {q.description}
                </span>
              </motion.button>
            ))}
          </motion.div>
        </motion.section>

        <motion.section variants={item} className="mb-16">
          <motion.h2
            className="mb-6 text-center text-xs font-semibold uppercase tracking-wider text-text-tertiary"
            variants={item}
          >
            Research Capabilities
          </motion.h2>

          <motion.div
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
            variants={container}
          >
            {capabilities.map((cap) => (
              <motion.div
                key={cap.title}
                variants={cardItem}
                whileHover={{ y: -3, scale: 1.01 }}
                className={`group relative overflow-hidden rounded-xl border ${cap.border} bg-gradient-to-b ${cap.gradient} p-5 transition-all duration-300 hover:shadow-lg hover:shadow-black/20`}
              >
                <div
                  className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ boxShadow: `inset 0 0 30px rgba(var(--${cap.accent.split('-')[1]}-rgb), 0.04)` }}
                  aria-hidden="true"
                />

                <span
                  className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-card-600 text-lg ${cap.accent}`}
                  aria-hidden="true"
                >
                  {cap.icon}
                </span>
                <h3 className={`mb-1.5 text-sm font-semibold ${cap.accent}`}>
                  {cap.title}
                </h3>
                <p className="text-xs leading-relaxed text-text-tertiary">
                  {cap.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        <motion.section variants={item}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
              Recent Research Projects
            </h2>
            <button
              type="button"
              className="text-xs font-medium text-accent-primary transition-colors hover:text-accent-primary-hover focus-visible:outline-none focus-visible:underline"
            >
              View all projects →
            </button>
          </div>

          <motion.div className="grid grid-cols-1 gap-4 sm:grid-cols-2" variants={container}>
            {recentProjects.map((project) => (
              <motion.div
                key={project.title}
                variants={cardItem}
                whileHover={{ y: -2 }}
                className="group flex cursor-pointer items-start gap-3.5 rounded-xl border border-border-600 bg-card-600 p-5 transition-all duration-300 hover:border-border-500 hover:bg-card-500"
                role="button"
                tabIndex={0}
                aria-label={`Project: ${project.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleQuestionClick(project.title)
                  }
                }}
              >
                <span
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card-600 text-base"
                  aria-hidden="true"
                >
                  {project.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="truncate text-sm font-semibold text-text-primary transition-colors group-hover:text-accent-primary">
                      {project.title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        project.status === 'In Progress'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : project.status === 'Completed'
                            ? 'bg-blue-500/10 text-blue-400'
                            : 'bg-amber-500/10 text-amber-400'
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-text-tertiary">
                    {project.description}
                  </p>
                  <p className="mt-1 text-[11px] text-text-tertiary">{project.date}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        <motion.footer
          className="mt-16 text-center text-xs text-text-tertiary"
          variants={item}
        >
          BioPharmaAI Research Copilot · v2.4.1
        </motion.footer>
      </div>
    </motion.div>
  )
}
