export type SectionId = string;

export interface ReportSection {
  id: SectionId;
  sectionNumber: string;
  title: string;
  content: string;
  status: SectionStatus;
  aiGenerated: boolean;
  wordCount: number;
  figures: FigurePlaceholder[];
  citations: Citation[];
  suggestions: AISuggestion[];
}

export type SectionStatus = 'draft' | 'ai_draft' | 'completed' | 'not_started';

export type SuggestionType = 'data' | 'style' | 'citation' | 'structure' | 'recommendation';

export type SuggestionStatus = 'pending' | 'accepted' | 'dismissed';

export interface FigurePlaceholder {
  id: string;
  label: string;
  type: 'mol_star_screenshot' | 'chart' | 'table' | 'upload';
  sourceId?: string;
  caption?: string;
}

export interface Citation {
  id: string;
  text: string;
  doi?: string;
  pmId?: string;
  suggested: boolean;
}

export interface AISuggestion {
  id: string;
  type: SuggestionType;
  text: string;
  status: SuggestionStatus;
  actionLabel?: string;
}

export interface ReportDocument {
  sessionId: string;
  title: string;
  sections: ReportSection[];
  generatedAt: string;
  version: number;
  exportFormats: ('pdf' | 'docx' | 'html')[];
}
