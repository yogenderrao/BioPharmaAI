import { useState, type FormEvent } from 'react'
import { Bot, Send, User, Dna, Pill, FileText } from 'lucide-react'
import { drugCandidates } from '../data/mockData'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const suggestions = [
  'What are the latest developments in Alzheimer\'s therapeutics?',
  'Analyze the Lipinski Rule of Five for our drug candidates',
  'Summarize protein targets for Non-Small Cell Lung Cancer',
  'Compare EGFR and HER2 as oncology drug targets',
]

const initialMessages: Message[] = [
  {
    role: 'assistant',
    content: 'Hello! I am your AI Research Assistant for drug discovery. I can help with disease analysis, protein target information, drug candidate evaluation, and research summarization. What would you like to explore today?',
  },
]

export default function AIResearchAssistant() {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg: Message = { role: 'user', content: input }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    setTimeout(() => {
      const response = generateResponse(input)
      setMessages((prev) => [...prev, { role: 'assistant', content: response }])
      setLoading(false)
    }, 1200)
  }

  const handleSuggestion = (text: string) => {
    setInput(text)
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      <div className="flex flex-1 flex-col rounded-xl border border-surface-800 bg-surface-900">
        <div className="flex items-center gap-2 border-b border-surface-800 px-5 py-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-600/10 text-primary-400">
            <Bot size={16} />
          </div>
          <span className="text-sm font-semibold text-surface-100">AI Research Assistant</span>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-accent-400">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
            Online
          </span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 p-5">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-600/10 text-primary-400">
                  <Bot size={16} />
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary-600/20 text-surface-200'
                    : 'bg-surface-800 text-surface-300'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-600/10 text-accent-400">
                  <User size={16} />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-600/10 text-primary-400">
                <Bot size={16} />
              </div>
              <div className="rounded-xl bg-surface-800 px-4 py-3 text-sm text-surface-400">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-surface-400" style={{ animationDelay: '0ms' }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-surface-400" style={{ animationDelay: '150ms' }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-surface-400" style={{ animationDelay: '300ms' }} />
                </span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-surface-800 p-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about diseases, proteins, drug candidates..."
              className="flex-1 rounded-lg border border-surface-700 bg-surface-800 px-4 py-2.5 text-sm text-surface-200 placeholder-surface-500 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={16} />
              Send
            </button>
          </div>
        </form>
      </div>

      <div className="hidden w-64 shrink-0 lg:block">
        <div className="rounded-xl border border-surface-800 bg-surface-900 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-400 mb-3">Suggested Queries</h3>
          <div className="space-y-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSuggestion(s)}
                className="w-full rounded-lg bg-surface-800 px-3 py-2.5 text-left text-xs text-surface-300 hover:bg-surface-700 hover:text-surface-200 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-surface-800 bg-surface-900 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-400 mb-3">Quick Actions</h3>
          <div className="space-y-2">
            <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-surface-300 hover:bg-surface-800 transition-colors">
              <Dna size={14} className="text-primary-400" />
              Protein lookup
            </button>
            <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-surface-300 hover:bg-surface-800 transition-colors">
              <Pill size={14} className="text-accent-400" />
              Drug screening
            </button>
            <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-surface-300 hover:bg-surface-800 transition-colors">
              <FileText size={14} className="text-amber-400" />
              Generate report
            </button>
            <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-surface-300 hover:bg-surface-800 transition-colors">
              <Dna size={14} className="text-red-400" />
              Safety analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function generateResponse(input: string): string {
  const lower = input.toLowerCase()

  if (lower.includes('alzheimer') || lower.includes('amyloid') || lower.includes('bace')) {
    return '**Alzheimer\'s Disease** — Our pipeline includes:\n\n• **BACE1-017** (Phase II): BACE1 inhibitor, 8.4 nM affinity, passes Lipinski (0 violations)\n• **BACE1-042** (Preclinical): Second-generation inhibitor, 2.1 nM affinity, 1 Lipinski violation (MW 512 Da)\n• Both candidates show low toxicity profiles\n\nKey target proteins: Amyloid-beta Precursor Protein (P05067), BACE1, Tau, APOE4.\n\nRecent findings: BACE1 inhibitors show ~30% cognitive decline reduction in Phase III trials across the field.'
  }

  if (lower.includes('lipinski') || lower.includes('drug-likeness') || lower.includes('rule of five')) {
    const passed = drugCandidates.filter((d) => d.lipinskiPass).length
    const failed = drugCandidates.filter((d) => !d.lipinskiPass).length
    return `**Lipinski Rule of Five Analysis** — ${passed} of ${drugCandidates.length} candidates pass (${((passed / drugCandidates.length) * 100).toFixed(0)}%):\n\n` +
      drugCandidates.map((d) =>
        `• **${d.name}**: ${d.lipinskiPass ? '✅ Pass' : '❌ Fail'} — ${d.lipinskiViolations} violation(s) | MW: ${d.molecularWeight} Da | logP: ${d.logP} | HBD: ${d.hBondDonors} | HBA: ${d.hBondAcceptors}`
      ).join('\n') +
      `\n\n**Summary**: ${failed} candidate(s) need optimization. DMD-EX23 has the most violations (${drugCandidates.filter(d => !d.lipinskiPass)[0]?.lipinskiViolations || 2}) due to high MW and logP.`
  }

  if (lower.includes('nsclc') || lower.includes('lung cancer') || lower.includes('egfr') || lower.includes('non-small')) {
    return '**Non-Small Cell Lung Cancer (NSCLC)** — Key insights:\n\n' +
      '**Target Proteins:**\n• **EGFR** (P00533): Primary driver, TKI target\n• KRAS G12C, ALK, ROS1, PD-L1\n\n' +
      '**Our Pipeline:**\n• **EGFRi-212** (Phase III): 1.8 nM affinity, 68% ORR, passes Lipinski\n• **EGFRi-387** (Preclinical): Fourth-gen, targets T790M/C797S, 0.9 nM affinity\n\n' +
      '**Key Mutations:** EGFR exon 19 deletion, L858R, T790M, C797S\n\nResistance to third-gen TKIs (C797S) is being addressed by our fourth-gen inhibitor EGFRi-387.'
  }

  if (lower.includes('her2') || lower.includes('breast cancer') || lower.includes('erbb2')) {
    return '**HER2+ Breast Cancer** — Pipeline overview:\n\n' +
      '**Target:** HER2/ErbB2 (P04626) — 1255 aa, tyrosine kinase receptor\n\n' +
      '**Our Candidate:**\n• **HER2i-094** (Phase I): 3.2 nM affinity, 1 Lipinski violation (MW 528 Da), 52% tumor reduction in xenografts\n\n' +
      '**Key Challenges:**\n• Brain metastasis (HER2i-094 BBB penetration under evaluation)\n• Acquired resistance mechanisms involving PI3K/AKT/mTOR pathway\n\n' +
      '**Research Priority:** Combination therapy with trastuzumab biosimilar and HER2i-094 is being explored in preclinical models.'
  }

  if (lower.includes('parkinson') || lower.includes('synuclein') || lower.includes('snca')) {
    return '**Parkinson\'s Disease** — Research summary:\n\n' +
      '**Target Proteins:**\n• **Alpha-synuclein** (P37840): 140 aa, presynaptic protein\n• LRRK2, DJ-1, Parkin\n\n' +
      '**Our Pipeline:**\n• **SYN-022** (Preclinical): Aggregation inhibitor, 12.6 nM affinity, passes Lipinski (0 violations)\n\n' +
      '**Recent Advances:**\n• Alpha-synuclein seeding amplification assay enables early diagnosis\n• LRRK2 kinase inhibitors show neuroprotection in G2019S carriers\n\n' +
      'SYN-022 targets oligomer formation at the NAC domain interface.'
  }

  return 'I can help you explore:\n\n' +
    '🔬 **Disease Analysis** — Alzheimer\'s, Parkinson\'s, NSCLC, HER2+ Breast Cancer, DMD, Rheumatoid Arthritis\n\n' +
    '🧬 **Protein Targets** — APP, Alpha-synuclein, HER2, EGFR, Dystrophin, TNF-alpha\n\n' +
    '💊 **Drug Candidates** — Screening results, Lipinski Rule of Five, binding affinities\n\n' +
    '📊 **Reports** — Research summaries, pipeline status, literature reviews\n\n' +
    'What specific area would you like to explore?'
}


