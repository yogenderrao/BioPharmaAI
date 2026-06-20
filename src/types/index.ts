export interface Disease {
  id: string
  name: string
  description: string
  category: 'neurodegenerative' | 'oncological' | 'genetic' | 'autoimmune' | 'metabolic'
  prevalence: string
  geneMutations: string[]
  proteinTargets: string[]
  drugsInPipeline: number
  status: 'active' | 'monitoring' | 'archived'
  researchSummary: string
}

export interface Protein {
  id: string
  name: string
  uniprotId: string
  organism: string
  function: string
  sequence: string
  length: number
  molecularWeight: string
  domains: string[]
  relatedDiseases: string[]
  structureStatus: 'resolved' | 'predicted' | 'unknown'
}

export interface DrugCandidate {
  id: string
  name: string
  smiles: string
  molecularFormula: string
  molecularWeight: number
  logP: number
  hBondDonors: number
  hBondAcceptors: number
  rotatableBonds: number
  lipinskiViolations: number
  lipinskiPass: boolean
  targetProtein: string
  targetDisease: string
  phase: 'discovery' | 'preclinical' | 'phase1' | 'phase2' | 'phase3'
  status: 'active' | 'on-hold' | 'failed' | 'approved'
  toxicity: 'low' | 'moderate' | 'high'
  bindingAffinity: string
}

export interface ResearchReport {
  id: string
  title: string
  type: 'disease-analysis' | 'protein-review' | 'drug-screening' | 'literature-review' | 'pipeline-summary'
  summary: string
  keyFindings: string[]
  date: string
  status: 'draft' | 'final' | 'archived'
  author: string
}

export interface Activity {
  id: string
  type: 'disease' | 'protein' | 'drug' | 'report'
  action: string
  target: string
  timestamp: string
  user: string
}

export interface DashboardStats {
  diseasesAnalyzed: number
  proteinsIdentified: number
  drugCandidates: number
  researchReports: number
  activeStudies: number
  avgBindingAffinity: number
}
