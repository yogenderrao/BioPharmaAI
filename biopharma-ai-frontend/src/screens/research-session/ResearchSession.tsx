import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { useSessionStore } from '@/stores/session-store'
import {
  startResearch,
  answerQuestion,
  type StageQuestionOut,
  type QuestionOptionOut,
} from '@/api/research'

type MessageRole = 'ai' | 'user'

interface Message {
  id: string
  role: MessageRole
  text: string
}

type OptionCard = {
  id: string
  icon: string
  label: string
  description: string
  value: string
}

const stages = [
  { index: 0, label: 'Define Goal' },
  { index: 1, label: 'Configure Analysis' },
  { index: 2, label: 'Select Sources' },
  { index: 3, label: 'Review Context' },
  { index: 4, label: 'Generate Workspace' },
]

const STAGE_ID_TO_INDEX: Record<string, number> = {
  define_goal: 0,
  configure_analysis: 1,
  select_sources: 2,
  review_context: 3,
  generate: 4,
}

const ICON_POOL = ['💊', '🎯', '📚', '🔄', '🧬', '🧪', '🏗️', '📊', '📈', '🔬', '🧬', '🏥']

function toOptionCards(opts: QuestionOptionOut[]): OptionCard[] {
  return opts.map((o, i) => ({
    id: o.id,
    icon: ICON_POOL[i % ICON_POOL.length],
    label: o.label,
    description: o.description,
    value: o.id,
  }))
}

function ChatBubble({ message, index }: { message: Message; index: number }) {
  const isAI = message.role === 'ai'
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1], delay: index * 0.08 }}
      className={`flex ${isAI ? 'justify-start' : 'justify-end'} mb-4`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-relaxed ${
          isAI
            ? 'bg-card-600 border border-border-600 text-text-secondary rounded-bl-md'
            : 'bg-accent-primary-dim text-accent-primary border border-accent-primary/20 rounded-br-md'
        }`}
      >
        {message.text}
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="flex justify-start mb-4"
    >
      <div className="bg-card-600 border border-border-600 rounded-2xl rounded-bl-md px-5 py-4 flex items-center gap-2">
        <motion.span
          className="w-2 h-2 rounded-full bg-text-tertiary inline-block"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.span
          className="w-2 h-2 rounded-full bg-text-tertiary inline-block"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
        />
        <motion.span
          className="w-2 h-2 rounded-full bg-text-tertiary inline-block"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        />
      </div>
    </motion.div>
  )
}

export function ResearchSession() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const loadSession = useSessionStore((s) => s.loadSession)
  const updateSessionStatus = useSessionStore((s) => s.updateSessionStatus)

  const [backendSessionId, setBackendSessionId] = useState<string | null>(null)
  const [stage, setStage] = useState(0)
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null)
  const [selectedAnalyses, setSelectedAnalyses] = useState<string[]>([])
  const [selectedSources, setSelectedSources] = useState<string[]>([])
  const [currentStageQ, setCurrentStageQ] = useState<StageQuestionOut | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)

  // Accumulated answers persist across stage transitions for the Review Context summary
  const [accumulatedAnswers, setAccumulatedAnswers] = useState<Record<string, string | string[]>>({
    define_goal: '',
    configure_analysis: [],
    select_sources: [],
  })

  const chatEndRef = useRef<HTMLDivElement>(null)
  const questionAddedRef = useRef<Set<string>>(new Set())

  const addMessages = useCallback((newMessages: Message[]) => {
    setMessages((prev) => [...prev, ...newMessages])
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // ── Load frontend session & start backend research ────────────────
  const startMutation = useMutation({
    mutationFn: (query: string) => startResearch(query),
    onSuccess: (data) => {
      setApiError(null)
      setBackendSessionId(data.session_id)
      const sq = data.current_stage
      setStage(STAGE_ID_TO_INDEX[sq.stage_id] ?? 0)
      setCurrentStageQ(sq)
      setSelectedGoal(null)
      setSelectedAnalyses([])
      setSelectedSources([])
    },
    onError: (err) => {
      setApiError(err instanceof Error ? err.message : 'Failed to start research session')
    },
  })

  useEffect(() => {
    if (!sessionId) return
    loadSession(sessionId)
    const sessions = useSessionStore.getState().sessions
    const session = sessions.get(sessionId)
    const query = session?.query ?? 'BioPharma research'

    startMutation.mutate(query)
  }, [sessionId])

  // ── Display AI question when a new stage question arrives ─────────
  useEffect(() => {
    if (!currentStageQ) return
    if (questionAddedRef.current.has(currentStageQ.question)) return
    questionAddedRef.current.add(currentStageQ.question)
    addMessages([{ id: crypto.randomUUID(), role: 'ai', text: currentStageQ.question }])
  }, [currentStageQ])

  // ── Answer mutation ───────────────────────────────────────────────
  const answerMutation = useMutation({
    mutationFn: (answers: string[]) =>
      answerQuestion(backendSessionId ?? '', answers),
    onSuccess: (data) => {
      setApiError(null)
      if (data.stage) {
        const nextIdx = STAGE_ID_TO_INDEX[data.stage.stage_id] ?? stage + 1
        setStage(nextIdx)
        setCurrentStageQ(data.stage)
        setSelectedGoal(null)
        setSelectedAnalyses([])
        setSelectedSources([])
      }
      if (data.is_complete && sessionId) {
        updateSessionStatus(sessionId, 'completed')
      }
    },
    onError: (err) => {
      setApiError(err instanceof Error ? err.message : 'Failed to submit answer')
    },
  })

  const isAnswering = answerMutation.isPending
  const isStarting = startMutation.isPending

  // ── Answer handlers ───────────────────────────────────────────────
  const advanceStage = useCallback(
    (userMessage: string, apiAnswers: string[], stageKey: string, stageLabels: string | string[]) => {
      addMessages([{ id: crypto.randomUUID(), role: 'user', text: userMessage }])
      setAccumulatedAnswers((prev) => ({ ...prev, [stageKey]: stageLabels }))
      answerMutation.mutate(apiAnswers)
    },
    [addMessages, answerMutation],
  )

  const handleGoalSelect = (option: OptionCard) => {
    if (selectedGoal) return
    setSelectedGoal(option.value)
    advanceStage(option.label, [option.value], 'define_goal', option.label)
  }

  const handleAnalysisToggle = (value: string) => {
    setSelectedAnalyses((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    )
  }

  const handleAnalysisSubmit = () => {
    if (selectedAnalyses.length === 0) return
    const labels = selectedAnalyses
      .map((v) => currentStageQ?.options.find((o) => o.id === v)?.label ?? v)
    advanceStage(labels.join(', '), selectedAnalyses, 'configure_analysis', labels)
  }

  const handleSourceToggle = (value: string) => {
    setSelectedSources((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    )
  }

  const handleSourceSubmit = () => {
    if (selectedSources.length === 0) return
    const labels = selectedSources
      .map((v) => currentStageQ?.options.find((o) => o.id === v)?.label ?? v)
    advanceStage(labels.join(', '), selectedSources, 'select_sources', labels)
  }

  const handleConfirm = () => {
    addMessages([{ id: crypto.randomUUID(), role: 'user', text: 'Confirmed' }])
    setAccumulatedAnswers((prev) => ({ ...prev, review_context: 'Confirmed' }))
    setStage(4)
    if (sessionId) updateSessionStatus(sessionId, 'completed')
  }

  const handleGenerate = () => {
    navigate(`/workspace/${backendSessionId}`)
  }

  // ── Derive current options from API data ───────────────────────────
  const currentOptions = currentStageQ ? toOptionCards(currentStageQ.options) : []
  const stageProgress = ((stage) / (stages.length - 1)) * 100

  const stage0Ready = !isAnswering && !isStarting && stage === 0 && !selectedGoal && messages.length > 0
  const stage1Ready = !isAnswering && !isStarting && stage === 1 && messages.length > 0
  const stage2Ready = !isAnswering && !isStarting && stage === 2 && messages.length > 0
  const stage3Ready = !isAnswering && !isStarting && stage === 3 && messages.length > 0
  const stage4Ready = !isAnswering && !isStarting && stage === 4 && messages.length > 0

  return (
    <div className="h-full flex flex-col bg-deep-900">
      <div className="shrink-0 px-8 pt-6 pb-4 border-b border-border-600">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-text-primary">Research Session</h2>
          <span className="text-xs text-text-tertiary font-mono">
            Stage {stage + 1} of {stages.length}
          </span>
        </div>
        <div className="flex items-center gap-0 w-full" role="progressbar" aria-valuenow={stage + 1} aria-valuemin={1} aria-valuemax={5} aria-label="Research progress">
          {stages.map((s, i) => {
            const isActive = i === stage
            const isComplete = i < stage
            return (
              <div key={s.index} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-2 shrink-0">
                  <motion.div
                    animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isComplete
                        ? 'bg-accent-primary text-white'
                        : isActive
                          ? 'bg-accent-primary text-white ring-2 ring-accent-primary/40'
                          : 'bg-card-600 text-text-tertiary border border-border-600'
                    }`}
                  >
                    {isComplete ? '✓' : s.index + 1}
                  </motion.div>
                  <span
                    className={`text-xs font-medium hidden sm:inline transition-colors ${
                      isActive ? 'text-accent-primary' : isComplete ? 'text-text-secondary' : 'text-text-tertiary'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {i < stages.length - 1 && (
                  <div className="flex-1 h-px mx-3 bg-border-600 relative">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: isComplete ? '100%' : '0%' }}
                      transition={{ duration: 0.6, ease: 'easeInOut' }}
                      className="absolute inset-0 bg-accent-primary"
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {apiError && (
        <div className="shrink-0 px-8 py-3 bg-red-950/60 border-b border-red-800/40" role="alert">
          <div className="flex items-center gap-3">
            <span className="text-red-400 text-sm shrink-0">⚠️</span>
            <p className="text-sm text-red-300 flex-1">{apiError}</p>
            <button
              onClick={() => { setApiError(null); startMutation.reset(); answerMutation.reset() }}
              className="text-xs text-red-400 hover:text-red-300 underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
      <div className="flex-1 flex min-h-0">
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-y-auto px-8 py-6 scrollbar-thin">
            {isStarting && messages.length === 0 && !apiError && (
              <div className="flex items-center justify-center h-full">
                <div className="w-full max-w-lg space-y-5">
                  <div className="flex justify-start">
                    <div className="bg-card-600 border border-border-600 rounded-2xl rounded-bl-md p-5 w-3/4">
                      <div className="space-y-2.5 animate-pulse">
                        <div className="h-3 bg-card-500 rounded w-full" />
                        <div className="h-3 bg-card-500 rounded w-5/6" />
                        <div className="h-3 bg-card-500 rounded w-2/3" />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="bg-accent-primary-dim border border-accent-primary/20 rounded-2xl rounded-br-md p-5 w-1/2">
                      <div className="space-y-2.5 animate-pulse">
                        <div className="h-3 bg-accent-primary/20 rounded w-full" />
                        <div className="h-3 bg-accent-primary/20 rounded w-4/5" />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="bg-card-600 border border-border-600 rounded-2xl rounded-bl-md p-5 w-2/3">
                      <div className="space-y-2.5 animate-pulse">
                        <div className="h-3 bg-card-500 rounded w-full" />
                        <div className="h-3 bg-card-500 rounded w-3/4" />
                        <div className="h-3 bg-card-500 rounded w-1/2" />
                        <div className="h-3 bg-card-500 rounded w-5/6" />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center pt-2">
                    <div className="flex items-center gap-2 text-xs text-text-tertiary">
                      <motion.span
                        className="w-1.5 h-1.5 rounded-full bg-accent-primary inline-block"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      <motion.span
                        className="w-1.5 h-1.5 rounded-full bg-accent-primary inline-block"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                      />
                      <motion.span
                        className="w-1.5 h-1.5 rounded-full bg-accent-primary inline-block"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                      />
                      Initializing research session...
                    </div>
                  </div>
                </div>
              </div>
            )}

            {apiError && !isStarting && messages.length === 0 && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center space-y-4">
                  <span className="text-4xl block opacity-40">⚠️</span>
                  <p className="text-sm text-text-tertiary max-w-md">
                    Could not connect to the research backend. Make sure the API server is running at <span className="font-mono text-text-secondary">http://127.0.0.1:8000</span>.
                  </p>
                  <button
                    onClick={() => {
                      setApiError(null)
                      startMutation.reset()
                      const sessions = useSessionStore.getState().sessions
                      const session = sessionId ? sessions.get(sessionId) : undefined
                      const query = session?.query ?? 'BioPharma research'
                      startMutation.mutate(query)
                    }}
                    className="px-6 py-2.5 bg-accent-primary text-black rounded-lg text-sm font-semibold hover:bg-accent-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
                  >
                    Retry Connection
                  </button>
                </div>
              </div>
            )}

            <AnimatePresence mode="popLayout">
              {messages.map((msg, i) => (
                <ChatBubble key={msg.id} message={msg} index={i} />
              ))}
            </AnimatePresence>

            <AnimatePresence>
              {isAnswering && <TypingIndicator />}
            </AnimatePresence>

            {stage0Ready && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4"
                role="group"
                aria-label="Research goal options"
              >
                {currentOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleGoalSelect(opt)}
                    className="text-left bg-card-600 border border-border-600 rounded-xl p-5 hover:bg-card-500 hover:border-accent-primary/40 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary group"
                  >
                    <span className="text-xl block mb-1.5">{opt.icon}</span>
                    <div className="font-semibold text-sm text-text-primary group-hover:text-accent-primary transition-colors">{opt.label}</div>
                    <div className="text-xs text-text-tertiary mt-0.5 leading-relaxed">{opt.description}</div>
                  </button>
                ))}
              </motion.div>
            )}

            {stage1Ready && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="mb-4"
                role="group"
                aria-label="Analysis approach options"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {currentOptions.map((opt) => {
                    const checked = selectedAnalyses.includes(opt.value)
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleAnalysisToggle(opt.value)}
                        className={`text-left bg-card-600 border rounded-xl p-5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary group ${
                          checked
                            ? 'border-accent-primary/60 bg-accent-primary-dim/30'
                            : 'border-border-600 hover:border-border-500 hover:bg-card-500'
                        }`}
                        aria-pressed={checked}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              checked
                                ? 'bg-accent-primary border-accent-primary'
                                : 'border-border-500 group-hover:border-text-tertiary'
                            }`}
                          >
                            {checked && (
                              <motion.svg
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-3 h-3 text-white"
                                viewBox="0 0 12 12"
                                fill="none"
                              >
                                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </motion.svg>
                            )}
                          </div>
                          <div>
                            <span className="text-lg mr-2">{opt.icon}</span>
                            <span className="font-semibold text-sm text-text-primary">{opt.label}</span>
                            <div className="text-xs text-text-tertiary mt-0.5 leading-relaxed">{opt.description}</div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: selectedAnalyses.length > 0 ? 1 : 0.4 }}
                  onClick={handleAnalysisSubmit}
                  disabled={selectedAnalyses.length === 0}
                  className="px-6 py-2.5 bg-accent-primary text-black rounded-lg text-sm font-semibold hover:bg-accent-primary-hover disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
                >
                  {selectedAnalyses.length === 0 ? 'Select at least one' : `Continue (${selectedAnalyses.length} selected)`}
                </motion.button>
              </motion.div>
            )}

            {stage2Ready && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="mb-4"
                role="group"
                aria-label="Data source options"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {currentOptions.map((opt) => {
                    const checked = selectedSources.includes(opt.value)
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleSourceToggle(opt.value)}
                        className={`text-left bg-card-600 border rounded-xl p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary group ${
                          checked
                            ? 'border-accent-primary/60 bg-accent-primary-dim/30'
                            : 'border-border-600 hover:border-border-500 hover:bg-card-500'
                        }`}
                        aria-pressed={checked}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              checked
                                ? 'bg-accent-primary border-accent-primary'
                                : 'border-border-500 group-hover:border-text-tertiary'
                            }`}
                          >
                            {checked && (
                              <motion.svg
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-3 h-3 text-white"
                                viewBox="0 0 12 12"
                                fill="none"
                              >
                                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </motion.svg>
                            )}
                          </div>
                          <div>
                            <span className="text-lg mr-2">{opt.icon}</span>
                            <span className="font-semibold text-sm text-text-primary">{opt.label}</span>
                            <div className="text-xs text-text-tertiary mt-0.5 leading-relaxed">{opt.description}</div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: selectedSources.length > 0 ? 1 : 0.4 }}
                  onClick={handleSourceSubmit}
                  disabled={selectedSources.length === 0}
                  className="px-6 py-2.5 bg-accent-primary text-black rounded-lg text-sm font-semibold hover:bg-accent-primary-hover disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
                >
                  {selectedSources.length === 0 ? 'Select at least one' : `Continue (${selectedSources.length} selected)`}
                </motion.button>
              </motion.div>
            )}

            {stage3Ready && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="mb-4 max-w-lg"
              >
                <div className="bg-card-600 border border-border-600 rounded-xl p-5 space-y-3 mb-4">
                  <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">Research Context Summary</h3>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-text-tertiary">Goal</span>
                    <span className="text-sm text-text-primary font-medium">
                      {(typeof accumulatedAnswers.define_goal === 'string' ? accumulatedAnswers.define_goal : '') || 'TBD'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-text-tertiary">Analysis</span>
                    <span className="text-sm text-text-primary font-medium">
                      {Array.isArray(accumulatedAnswers.configure_analysis) && accumulatedAnswers.configure_analysis.length > 0
                        ? accumulatedAnswers.configure_analysis.join(', ')
                        : 'TBD'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-text-tertiary">Data Sources</span>
                    <span className="text-sm text-text-primary font-medium">
                      {Array.isArray(accumulatedAnswers.select_sources) && accumulatedAnswers.select_sources.length > 0
                        ? accumulatedAnswers.select_sources.join(', ')
                        : 'TBD'}
                    </span>
                  </div>
                </div>
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  onClick={handleConfirm}
                  className="px-6 py-2.5 bg-accent-primary text-black rounded-lg text-sm font-semibold hover:bg-accent-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
                >
                  Confirm & Continue
                </motion.button>
              </motion.div>
            )}

            {stage4Ready && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="mb-4"
              >
                <motion.button
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGenerate}
                  className="px-8 py-3 bg-accent-primary text-black rounded-xl text-sm font-bold hover:bg-accent-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary shadow-lg shadow-accent-primary/20"
                >
                  Generate Workspace
                </motion.button>
              </motion.div>
            )}

            <div ref={chatEndRef} />
          </div>

          {!isAnswering && stage === 0 && !selectedGoal && messages.length === 1 && (
            <div className="shrink-0 px-8 pb-4">
              <p className="text-xs text-text-tertiary">Select an option above to begin your research session.</p>
            </div>
          )}
        </div>

        <div className="hidden lg:flex flex-col w-72 shrink-0 border-l border-border-600 bg-deep-950 p-6 overflow-y-auto scrollbar-thin">
          {stage >= 0 && (
            <div className="mb-6 space-y-3">
              <h3 className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Research Context</h3>
              <div className="space-y-2">
                <div>
                  <div className="text-[10px] text-text-tertiary mb-0.5">Goal</div>
                  <div className="text-xs text-text-primary font-medium truncate" title={typeof accumulatedAnswers.define_goal === 'string' ? accumulatedAnswers.define_goal : ''}>
                    {(typeof accumulatedAnswers.define_goal === 'string' && accumulatedAnswers.define_goal) || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-text-tertiary mb-0.5">Analysis</div>
                  <div className="text-xs text-text-primary font-medium truncate" title={Array.isArray(accumulatedAnswers.configure_analysis) ? accumulatedAnswers.configure_analysis.join(', ') : ''}>
                    {Array.isArray(accumulatedAnswers.configure_analysis) && accumulatedAnswers.configure_analysis.length > 0
                      ? accumulatedAnswers.configure_analysis.join(', ')
                      : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-text-tertiary mb-0.5">Data Sources</div>
                  <div className="text-xs text-text-primary font-medium truncate" title={Array.isArray(accumulatedAnswers.select_sources) ? accumulatedAnswers.select_sources.join(', ') : ''}>
                    {Array.isArray(accumulatedAnswers.select_sources) && accumulatedAnswers.select_sources.length > 0
                      ? accumulatedAnswers.select_sources.join(', ')
                      : '—'}
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="flex-1" />
          <div className="pt-4 border-t border-border-600">
            <div className="flex justify-between text-xs text-text-tertiary mb-2">
              <span>Progress</span>
              <span>{Math.round(stageProgress)}%</span>
            </div>
            <div className="w-full h-1.5 bg-card-600 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stageProgress}%` }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
                className="h-full bg-gradient-to-r from-accent-primary to-cyan-500 rounded-full"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
