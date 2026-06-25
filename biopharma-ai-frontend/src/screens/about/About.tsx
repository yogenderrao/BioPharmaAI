export function About() {
  return (
    <div className="flex items-center justify-center min-h-full">
      <div className="max-w-lg text-center p-8">
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-accent-primary to-cyan-600 flex items-center justify-center text-2xl font-extrabold text-white mx-auto mb-6">
          BA
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-2">
          <span className="text-accent-primary">BioPharma</span>AI
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed mb-4">
          AI-guided research copilot for bioinformatics and drug discovery.
          Accelerate your research with intelligent analysis, molecular visualization,
          and AI-powered report generation.
        </p>
        <div className="text-xs text-text-tertiary space-y-1">
          <p>Version 2.4.1</p>
          <p>Built with React 19 · TypeScript 6 · Vite 8</p>
          <p className="mt-4">BioPharmaAI Research Platform</p>
        </div>
      </div>
    </div>
  )
}
