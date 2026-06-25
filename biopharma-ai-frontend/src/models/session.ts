export type SessionId = string;
export type Timestamp = string;

export interface ResearchSession {
  id: SessionId;
  title: string;
  query: string;
  status: SessionStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  objective: ResearchObjective;
  interviewContext: ContextMap;
  reportStatus: ReportStatus;
}

export type SessionStatus = 'draft' | 'in_progress' | 'completed' | 'archived';
export type ReportStatus = 'not_started' | 'draft' | 'generated';

export interface ResearchObjective {
  type: ResearchType;
  targetName: string;
  targetClass: TargetClass;
  therapeuticArea: string;
  method: AnalysisMethod;
  pdbTemplate?: string;
  library?: string;
}

export type ResearchType = 'discovery' | 'optimization' | 'mechanism' | 'admet';
export type TargetClass = 'kinase' | 'gpcr' | 'ion_channel' | 'ppi' | 'other';
export type AnalysisMethod = 'virtual_screening' | 'fragment_based' | 'ai_de_novo' | 'hit_expansion';

export type ContextKey = string;
export type ContextValue = string | string[] | number | boolean;

export interface ContextMap {
  [key: ContextKey]: ContextValue;
}
