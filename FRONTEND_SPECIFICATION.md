# BioPharmaAI — Frontend Technical Specification

> **Version:** 1.0.0  
> **Status:** Draft  
> **Applies to:** BioPharmaAI Research Copilot (Web)  

---

## Table of Contents

1. [Route Structure](#1-route-structure)
2. [Component Hierarchy](#2-component-hierarchy)
3. [State Management Architecture](#3-state-management-architecture)
4. [API Communication Strategy](#4-api-communication-strategy)
5. [Data Models / Interfaces](#5-data-models--interfaces)
6. [Folder Structure](#6-folder-structure)
7. [Mol* Integration Architecture](#7-mol-integration-architecture)
8. [Report Generation Architecture](#8-report-generation-architecture)
9. [AI Conversation State Flow](#9-ai-conversation-state-flow)

---

## 1. Route Structure

### 1.1 Route Table

| Path | Screen | Description |
|---|---|---|
| `/` | AI Research Home | Landing page — AI search entry point |
| `/interview/:sessionId` | Research Interview | Conversational question-answer session |
| `/workspace/:sessionId` | Research Workspace | Full research analysis workspace |
| `/workspace/:sessionId/protein/:compoundId` | Workspace (detail) | Deep link to specific compound in workspace |
| `/report/:sessionId` | Report Generator | AI-assisted report drafting |
| `/report/:sessionId/edit/:sectionId` | Report Editor | Direct link to a specific report section |
| `/projects` | Project List | All saved research projects |
| `/settings` | Settings | User preferences, API keys, theme |

### 1.2 Navigation Map

```
Sidebar (persistent, 4 entries)
├── Home (/) ─────────────────────────────────────┐
├── Interview (/interview/:sessionId) ─────────────┤
├── Workspace (/workspace/:sessionId) ─────────────┤
└── Report (/report/:sessionId) ───────────────────┘

Top bar (persistent)
├── Search overlay (opens modal, navigable to /)
├── Notifications dropdown
└── User menu (settings, profile, logout)
```

### 1.3 Route Guards

- `/interview/:sessionId` — requires `sessionId` to exist in local index; redirects to `/` with toast if not found.
- `/workspace/:sessionId` — requires analysis data to exist for session; shows loading skeleton while hydrating.
- `/report/:sessionId` — requires at least one completed analysis within session.

---

## 2. Component Hierarchy

### 2.1 Application Shell

```
<App>
├── <Sidebar>
│   ├── <SidebarLogo />
│   ├── <SidebarNav>
│   │   ├── <SidebarButton icon="search" route="/" />
│   │   ├── <SidebarButton icon="chat" route="/interview/:id" />
│   │   ├── <SidebarButton icon="workspace" route="/workspace/:id" />
│   │   └── <SidebarButton icon="report" route="/report/:id" />
│   └── <SidebarFooter>
│       ├── <SidebarButton icon="settings" />
│       └── <SidebarButton icon="profile" />
├── <TopBar>
│   ├── <TopBarTitle />
│   ├── <TopBarBadge label="v2.4" />
│   ├── <TopBarSearch />
│   ├── <NotificationBell />
│   └── <UserAvatar />
└── <ContentArea>
    └── <Outlet /> (routed screen)
```

### 2.2 AI Research Home (`/`)

```
<AIResearchHome>
├── <HeroSection>
│   ├── <Heading text="What would you like to research today?" />
│   └── <Subheading text="Describe your research question..." />
├── <ResearchSearchBox>
│   ├── <SearchInput placeholder="e.g. 'Identify novel inhibitors...'" />
│   └── <SearchSubmitButton />
├── <SuggestedQuestions>
│   └── <QuestionChip /> (×4 or more, clickable → navigates to interview)
└── <RecentProjects>
    ├── <SectionHeader title="Recent Research Projects" action="View all" />
    └── <ProjectList>
        └── <ProjectCard /> (×N)
            ├── <ProjectIcon />
            ├── <ProjectMeta (name, description, tags, timestamp) />
            └── <StatusBadge />
```

### 2.3 Research Interview (`/interview/:sessionId`)

```
<ResearchInterview>
├── <InterviewLayout>
│   ├── <InterviewMain>
│   │   ├── <ProgressHeader>
│   │   │   └── <ProgressIndicator>
│   │   │       ├── <ProgressStep /> (×5, states: done | current | pending)
│   │   │       └── <ProgressConnector /> (×4, with optional fill)
│   │   ├── <ChatScrollContainer>
│   │   │   └── <ChatMessage /> (×N)
│   │   │       ├── <ChatAvatar type="ai" />
│   │   │       ├── <ChatBubble>
│   │   │       │   ├── <MessageText />
│   │   │       │   └── <OptionCardGroup>
│   │   │       │       └── <OptionCard /> (×2-5)
│   │   │       │           ├── <OptionIcon />
│   │   │       │           ├── <OptionLabel />
│   │   │       │           └── <OptionDescription />
│   │   │       └── <ChatAvatar type="user" />
│   │   └── <ChatInput /> (free-text fallback)
│   └── <InterviewSidebar>
│       ├── <ContextSummaryPanel>
│       │   └── <ContextRow /> (×6: objective, target, area, class, method, PDB)
│       ├── <AvailableDataPanel>
│       │   └── <ContextRow /> (×3: libraries, structures, literature)
│       └── <AINoteCard />
```

### 2.4 Research Workspace (`/workspace/:sessionId`)

```
<ResearchWorkspace>
├── <WorkspaceContainer>
│   ├── <ResearchObjectiveSummary>
│   │   ├── <ObjectiveTitle />
│   │   ├── <ObjectiveSubtitle />
│   │   ├── <RunAnalysisButton />
│   │   └── <TagGroup>
│   │       └── <Tag /> (×N: hit discovery, target, class, disease, PDB, library)
│   ├── <DiseaseOverviewCard>
│   │   ├── <DiseaseStatGrid>
│   │   │   └── <DiseaseStat /> (×4: cases, survival, mutation freq, resistance)
│   │   └── <DiseaseDescription />
│   ├── <TargetProteinRankingCard>
│   │   ├── <CardHeader title="Target Protein Ranking" />
│   │   ├── <ProteinRankList>
│   │   │   └── <ProteinRankItem /> (×5+)
│   │   │       ├── <RankBadge position={1..N} />
│   │   │       ├── <CompoundInfo (name, description, score) />
│   │   │       └── <ScoreBar value={0-100} />
│   │   └── <CardFooter (count, view-all) />
│   ├── <MolStarViewerCard>
│   │   ├── <MolStarCanvas /> (headless, three.js canvas)
│   │   ├── <MolStarControls (fullscreen, screenshot, reset) />
│   │   └── <MolStarOverlay (tags, loading state) />
│   ├── <DrugCandidateAnalysisCard>
│   │   ├── <CompoundHeader (rank, name, formula) />
│   │   ├── <PropertyRow /> (×6: MW, logP, HBD, HBA, TPSA, dock score)
│   │   └── <TagGroup (Lipinski, lead-like, PAINS) />
│   ├── <LiteratureIntelligenceCard>
│   │   ├── <CardHeader title="Literature Intelligence" />
│   │   └── <LiteratureItem /> (×3)
│   │       ├── <LitTitle />
│   │       ├── <LitAuthors />
│   │       └── <LitMeta (journal, citations, similarity) />
│   └── <AIRecommendationsCard>
│       ├── <CardHeader title="AI Recommendations" />
│       └── <RecommendationItem /> (×4)
│           ├── <RecIcon />
│           ├── <RecText />
│           └── <RecActionLink />
```

### 2.5 Report Generator (`/report/:sessionId`)

```
<ReportGenerator>
├── <ReportHeader>
│   ├── <ReportTitle />
│   ├── <ReportSubtitle />
│   └── <ButtonGroup (preview, export PDF, generate) />
├── <ReportLayout>
│   ├── <ReportOutlineCard>
│   │   ├── <OutlineSection /> (×12, active state, check indicators)
│   │   └── <OutlineActions (add section, reorder) />
│   ├── <ReportEditor>
│   │   ├── <EditorToolbar>
│   │   │   ├── <FormatButton (B, I, U) />
│   │   │   ├── <HeadingSelector (H1, H2) />
│   │   │   ├── <InsertButton (cite, figure, table) />
│   │   │   └── <AIActionButton (AI Write, Polish) />
│   │   └── <EditorArea>
│   │       ├── <SectionLabel />
│   │       ├── <Paragraph /> (×2-3)
│   │       ├── <EditableTextArea />
│   │       └── <FigurePlaceholder /> (×N)
│   └── <AIWritingAssistantCard>
│       ├── <AIAssistantHeader />
│       └── <AISuggestion /> (×4)
│           ├── <SuggestionType />
│           ├── <SuggestionText />
│           └── <SuggestionActions (accept, dismiss) />
```

---

## 3. State Management Architecture

### 3.1 State Layers

```
┌─────────────────────────────────────────────────────┐
│                    Zustand Store                      │
│  ┌─────────────┐  ┌───────────┐  ┌────────────────┐  │
│  │  SessionStore │  │  Workspace  │  │  InterviewStore │  │
│  │  (sessions,   │  │  Store      │  │  (chat history, │  │
│  │   activeSession│  │  (proteins, │  │   current step,  │  │
│  │   sessionIndex)│  │  viewer,   │  │   context map)   │  │
│  └─────────────┘  │  analysis)  │  └────────────────┘  │
│                    └───────────┘                       │
│  ┌─────────────┐  ┌───────────┐  ┌────────────────┐  │
│  │  ReportStore │  │   UIStore  │  │   AuthStore     │  │
│  │  (sections,  │  │  (sidebar, │  │  (user, token,  │  │
│  │   content,   │  │   theme,   │  │   preferences)  │  │
│  │   suggestions)│  │   toasts)  │  │                 │  │
│  └─────────────┘  └───────────┘  └────────────────┘  │
└─────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────┐
│                   React Query Cache                   │
│  (server state: projects, literature, PDB metadata,  │
│   user settings, session list, compound library)     │
└─────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────┐
│                Local Component State                  │
│  (form inputs, hover states, animation triggers,     │
│   panel scroll positions, editor cursor)             │
└─────────────────────────────────────────────────────┘
```

### 3.2 Store Definitions

#### 3.2.1 `SessionStore`
```
State:
  sessions: Map<SessionId, ResearchSession>
  activeSessionId: SessionId | null
  isCreatingSession: boolean

Actions:
  createSession(query: string): SessionId
  loadSession(id: SessionId): void
  archiveSession(id: SessionId): void
  deleteSession(id: SessionId): void
  listSessions(): ResearchSession[]
```

#### 3.2.2 `InterviewStore`
```
State:
  currentStepIndex: number                  // 0-4
  steps: InterviewStep[]                    // 5 steps
  chatMessages: ChatMessage[]               // ordered message log
  contextMap: Record<string, ContextValue>  // accumulated answers
  availableOptions: OptionCard[]            // current render set
  isLoadingResponse: boolean

Actions:
  submitOption(selected: OptionCard): void
  submitFreeText(text: string): void
  goToStep(stepIndex: number): void
  resetInterview(): void
  generateContextSummary(): ContextSummary
```

#### 3.2.3 `WorkspaceStore`
```
State:
  objectiveSummary: ResearchObjective
  diseaseOverview: DiseaseOverview
  proteinRankings: RankedCompound[]
  selectedCompoundId: CompoundId | null
  molStarState: MolStarViewerState
  drugCandidate: DrugCandidateAnalysis
  literatureMatches: LiteratureItem[]
  aiRecommendations: AIRecommendation[]
  isLoading: boolean

Actions:
  loadWorkspaceData(sessionId: SessionId): void
  selectCompound(compoundId: CompoundId): void
  updateViewerState(partial: Partial<MolStarViewerState>): void
  refreshRankings(): void
  dismissRecommendation(id: string): void
```

#### 3.2.4 `ReportStore`
```
State:
  sessionId: SessionId
  sections: ReportSection[]
  activeSectionId: SectionId | null
  aiSuggestions: AISuggestion[]
  editorHistory: ContentSnapshot[]
  isGenerating: boolean

Actions:
  loadReport(sessionId: SessionId): void
  updateSectionContent(sectionId: SectionId, content: string): void
  addSection(afterId: SectionId, template: SectionTemplate): void
  reorderSection(sectionId: SectionId, newIndex: number): void
  acceptSuggestion(suggestionId: string): void
  dismissSuggestion(suggestionId: string): void
  generateFullReport(): Promise<ReportDocument>
  exportPDF(): void
  aiWriteSection(sectionId: SectionId, prompt: string): void
```

#### 3.2.5 `UIStore`
```
State:
  sidebarCollapsed: boolean
  activeScreen: ScreenId
  toasts: Toast[]
  globalSearchQuery: string
  isSearchOverlayOpen: boolean
  theme: 'dark' | 'light' (dark only for v1)

Actions:
  setActiveScreen(screen: ScreenId): void
  toggleSidebar(): void
  showToast(message: string, type: ToastType): void
  dismissToast(id: string): void
  setSearchQuery(query: string): void
```

### 3.3 State Flow Diagram

```
User Action
    │
    ▼
Component Event Handler
    │
    ├──→ Local state (UI-only, e.g. panel open/close)
    │
    ├──→ Zustand action (client business logic)
    │       │
    │       ├──→ Mutates store
    │       └──→ Triggers React Query invalidation
    │
    └──→ React Query mutation (server write)
            │
            ├──→ POST/PUT/DELETE to API
            └──→ On success → invalidates related queries
```

---

## 4. API Communication Strategy

### 4.1 Transport Layer

```
Base URL:   /api/v2
Protocol:   HTTPS only
Format:     JSON (request & response)
Auth:       Bearer token in Authorization header
            Token refreshed via /api/v2/auth/refresh (HttpOnly cookie)
```

### 4.2 Client

Use **React Query (TanStack Query v5)** with a thin Axios wrapper.

```
ApiClient instance:
  baseURL: /api/v2
  interceptors:
    request:  attach Bearer token
    response: 401 → trigger refresh flow → retry
              5xx → global error toast
  timeout: 30s (extended for AI generation: 120s)
```

### 4.3 Endpoints

| Method | Endpoint | Purpose | Cache Strategy |
|---|---|---|---|
| `POST` | `/sessions` | Create research session | Invalidate `['sessions']` |
| `GET` | `/sessions` | List all sessions | `staleTime: 30s` |
| `GET` | `/sessions/:id` | Get session detail | `staleTime: 15s` |
| `DELETE` | `/sessions/:id` | Archive session | Invalidate |
| `POST` | `/interview/init` | Start interview, get first AI question | — |
| `POST` | `/interview/respond` | Submit answer, get next AI question | — |
| `GET` | `/interview/:id/context` | Get accumulated context | `staleTime: 60s` |
| `POST` | `/workspace/:id/analyze` | Trigger analysis pipeline | — |
| `GET` | `/workspace/:id/rankings` | Get compound rankings | `staleTime: 30s` |
| `GET` | `/workspace/:id/compounds/:cid` | Get compound detail | `staleTime: 60s` |
| `GET` | `/workspace/:id/literature` | Get literature matches | `staleTime: 120s` |
| `GET` | `/workspace/:id/recommendations` | Get AI recommendations | `staleTime: 60s` |
| `GET` | `/workspace/:id/disease` | Get disease overview | `staleTime: 300s` |
| `GET` | `/pdb/:pdbId` | Fetch PDB metadata for Mol* | `staleTime: Infinity` |
| `GET` | `/pdb/:pdbId/structure` | Fetch PDB structure file | Dedicated cache |
| `POST` | `/report/:id/generate` | Generate full report (SSE) | — |
| `GET` | `/report/:id/sections` | Get report sections | `staleTime: 15s` |
| `PATCH` | `/report/:id/sections/:sid` | Update section content | Invalidate |
| `POST` | `/report/:id/suggestions` | Get AI writing suggestions | — |
| `POST` | `/report/export/:id` | Trigger PDF export | — |
| `GET` | `/literature/search` | Search literature | `staleTime: 120s` |

### 4.4 Real-Time / Streaming

| Channel | Transport | Purpose |
|---|---|---|
| Analysis progress | Server-Sent Events (SSE) | `GET /api/v2/workspace/:id/stream` |
| Report generation | Server-Sent Events (SSE) | `POST /api/v2/report/:id/generate` returns `text/event-stream` |
| Mol* structure load | HTTP/2 (binary) | Fetch PDB/MMCIF binary via dedicated endpoint |

### 4.5 Polling Fallback

For environments where SSE is unavailable:
- Analysis progress: poll `GET /workspace/:id/status` every 3s
- Report generation: poll `GET /report/:id/status` every 5s

### 4.6 Error Handling

```
ApiError shape:
{
  code: string;        // e.g. "SESSION_NOT_FOUND"
  message: string;     // user-facing message
  details?: unknown;   // debug info (dev only)
  requestId: string;   // correlation ID
}

Client handling:
  - React Query global onError → UIStore.showToast
  - Mutations return typed errors → component-level recovery
  - Network errors → retry (3×, exponential backoff)
  - AI timeout → specific "analysis taking longer" toast with cancel option
```

---

## 5. Data Models / Interfaces

### 5.1 Domain Primitives

```typescript
type SessionId = string;       // UUID v4
type CompoundId = string;      // e.g. "BIO-7823"
type SectionId = string;       // UUID v4
type PdbId = string;           // e.g. "1M17"
type UniProtId = string;       // e.g. "P00533"
type Timestamp = string;       // ISO 8601
type Confidence = number;      // 0.0 – 1.0
type DockingScore = number;    // kcal/mol, typically -14 to 0
```

### 5.2 Core Interfaces

```typescript
interface ResearchSession {
  id: SessionId;
  title: string;
  query: string;                    // original user query
  status: 'draft' | 'in_progress' | 'completed' | 'archived';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  objective: ResearchObjective;
  interviewContext: ContextMap;
  workspaceData?: WorkspaceData;
  reportStatus: 'not_started' | 'draft' | 'generated';
}

interface ResearchObjective {
  type: 'discovery' | 'optimization' | 'mechanism' | 'admet';
  targetName: string;               // e.g. "EGFR T790M"
  targetClass: 'kinase' | 'gpcr' | 'ion_channel' | 'ppi' | 'other';
  therapeuticArea: string;          // e.g. "NSCLC"
  method: 'virtual_screening' | 'fragment_based' | 'ai_de_novo' | 'hit_expansion';
  pdbTemplate?: PdbId;
  library?: string;
}

type ContextKey = string;
type ContextValue = string | string[] | number | boolean;
interface ContextMap {
  [key: ContextKey]: ContextValue;
}
```

### 5.3 Interview Models

```typescript
interface InterviewStep {
  index: number;                     // 0-4
  id: string;                        // e.g. "objective", "target", "method"
  label: string;                     // e.g. "Research Objective"
  status: 'pending' | 'current' | 'completed';
}

interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  timestamp: Timestamp;
  text: string;                      // markdown-supported
  options?: OptionCard[];            // present only on AI messages with choices
}

interface OptionCard {
  id: string;
  icon: string;                      // emoji or icon name
  label: string;
  description: string;
  value: ContextValue;
  metadata?: Record<string, unknown>;
}

interface ContextSummary {
  objective: string;
  target: string;
  therapeuticArea: string;
  targetClass: string;
  method: string;
  pdbTemplate: string;
  libraries: number;
  structures: number;
  literatureCount: number;
}
```

### 5.4 Workspace Models

```typescript
interface WorkspaceData {
  objectiveSummary: ResearchObjective;
  diseaseOverview: DiseaseOverview;
  compoundRankings: RankedCompound[];
  selectedCompound: RankedCompound | null;
  drugCandidateAnalysis: DrugCandidateAnalysis;
  literatureMatches: LiteratureMatch[];
  aiRecommendations: AIRecommendation[];
}

interface DiseaseOverview {
  name: string;                      // e.g. "Non-Small Cell Lung Cancer"
  description: string;               // markdown
  statistics: DiseaseStatistic[];
}

interface DiseaseStatistic {
  label: string;                     // e.g. "Annual Cases"
  value: string;                     // e.g. "1.8M"
  suffix?: string;                   // e.g. "%"
}

interface RankedCompound {
  rank: number;
  compoundId: CompoundId;
  name: string;                      // e.g. "BIO-7823"
  description: string;               // scaffold info
  molecularWeight: number;
  formula: string;
  dockingScore: DockingScore;
  confidence: Confidence;
  smiles: string;
}

interface DrugCandidateAnalysis {
  compoundId: CompoundId;
  rank: number;
  name: string;
  formula: string;
  properties: DrugProperty[];
  alerts: string[];                  // e.g. ["Lipinski OK", "Lead-like", "PAINS: 0"]
}

interface DrugProperty {
  name: string;                      // e.g. "Mol. Weight"
  key: string;                       // e.g. "mw"
  value: string | number;
  unit?: string;
  normalizedScore: number;           // 0-100 for bar display
  threshold?: string;                // e.g. "< 500"
  status?: 'pass' | 'warn' | 'fail';
}

interface LiteratureMatch {
  id: string;
  title: string;
  authors: string;
  journal: string;
  year: number;
  citationCount: number;
  similarityScore: Confidence;
  relevanceTag: 'highly_relevant' | 'relevant' | 'emerging' | 'method_match';
  doi?: string;
  pmId?: string;
}

interface AIRecommendation {
  id: string;
  icon: string;
  text: string;                      // markdown, with <strong> tags
  actionLabel: string;
  actionType: string;                // maps to a workspace action
}
```

### 5.5 Mol* Viewer State

```typescript
interface MolStarViewerState {
  pdbId: PdbId | null;
  isLoading: boolean;
  loadProgress: number;               // 0-100
  representation: 'cartoon' | 'surface' | 'ball_and_stick' | 'ribbon';
  showLigand: boolean;
  showWater: boolean;
  showHydrogens: boolean;
  colorScheme: 'chain' | 'element' | 'bfactor' | 'rainbow';
  backgroundColor: string;            // hex
  selectedResidues: string[];         // e.g. ["M793", "C797"]
  cameraPosition: CameraPosition;
  isFullscreen: boolean;
}

interface CameraPosition {
  x: number;
  y: number;
  z: number;
  target: [number, number, number];
}
```

### 5.6 Report Models

```typescript
interface ReportSection {
  id: SectionId;
  sectionNumber: string;              // e.g. "1", "3.1"
  title: string;                      // e.g. "Introduction"
  content: string;                    // rich text / markdown
  status: 'draft' | 'ai_draft' | 'completed' | 'not_started';
  aiGenerated: boolean;
  wordCount: number;
  figures: FigurePlaceholder[];
  citations: Citation[];
  suggestions: AISuggestion[];
}

interface FigurePlaceholder {
  id: string;
  label: string;                     // e.g. "Figure 1"
  type: 'mol_star_screenshot' | 'chart' | 'table' | 'upload';
  sourceId?: string;
  caption?: string;
}

interface Citation {
  id: string;
  text: string;                      // formatted citation
  doi?: string;
  pmId?: string;
  suggested: boolean;                // true if AI-proposed
}

interface AISuggestion {
  id: string;
  type: 'data' | 'style' | 'citation' | 'structure' | 'recommendation';
  text: string;                      // markdown
  status: 'pending' | 'accepted' | 'dismissed';
  actionLabel?: string;
}

interface ReportDocument {
  sessionId: SessionId;
  title: string;
  sections: ReportSection[];
  generatedAt: Timestamp;
  version: number;
  exportFormats: ('pdf' | 'docx' | 'html')[];
}
```

---

## 6. Folder Structure

```
src/
├── app/
│   ├── main.tsx                      # App entry, providers
│   ├── router.tsx                    # Route definitions + guards
│   └── providers.tsx                 # QueryClient, Store, Theme providers
│
├── screens/                          # Top-level route components
│   ├── research-home/
│   │   └── AIResearchHome.tsx
│   ├── research-interview/
│   │   └── ResearchInterview.tsx
│   ├── research-workspace/
│   │   └── ResearchWorkspace.tsx
│   └── report-generator/
│       └── ReportGenerator.tsx
│
├── components/                       # Shared UI components
│   ├── shell/
│   │   ├── AppShell.tsx
│   │   ├── Sidebar.tsx
│   │   ├── TopBar.tsx
│   │   └── ContentArea.tsx
│   ├── layout/
│   │   ├── Card.tsx
│   │   ├── CardHeader.tsx
│   │   ├── Grid.tsx
│   │   └── Section.tsx
│   ├── common/
│   │   ├── Button.tsx
│   │   ├── Tag.tsx
│   │   ├── Badge.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── Avatar.tsx
│   │   ├── SearchInput.tsx
│   │   ├── ProgressBar.tsx
│   │   └── Toast.tsx
│   ├── research/
│   │   ├── HeroSection.tsx
│   │   ├── ResearchSearchBox.tsx
│   │   ├── QuestionChip.tsx
│   │   ├── ProjectCard.tsx
│   │   └── ProjectList.tsx
│   ├── interview/
│   │   ├── ProgressIndicator.tsx
│   │   ├── ProgressStep.tsx
│   │   ├── ChatMessage.tsx
│   │   ├── ChatBubble.tsx
│   │   ├── ChatInput.tsx
│   │   ├── OptionCard.tsx
│   │   ├── OptionCardGroup.tsx
│   │   ├── ContextSummaryPanel.tsx
│   │   └── AINoteCard.tsx
│   ├── workspace/
│   │   ├── ResearchObjectiveSummary.tsx
│   │   ├── DiseaseOverviewCard.tsx
│   │   ├── DiseaseStat.tsx
│   │   ├── TargetProteinRankingCard.tsx
│   │   ├── ProteinRankItem.tsx
│   │   ├── ScoreBar.tsx
│   │   ├── DrugCandidateAnalysisCard.tsx
│   │   ├── PropertyRow.tsx
│   │   ├── LiteratureIntelligenceCard.tsx
│   │   ├── LiteratureItem.tsx
│   │   ├── AIRecommendationsCard.tsx
│   │   └── RecommendationItem.tsx
│   ├── molstar/
│   │   ├── MolStarViewer.tsx         # Integration wrapper
│   │   ├── MolStarCanvas.tsx         # Headless canvas component
│   │   ├── MolStarControls.tsx       # UI overlay controls
│   │   └── MolStarProvider.tsx       # Plugin lifecycle management
│   └── report/
│       ├── ReportHeader.tsx
│       ├── ReportOutlineCard.tsx
│       ├── OutlineSection.tsx
│       ├── ReportEditor.tsx
│       ├── EditorToolbar.tsx
│       ├── EditorArea.tsx
│       ├── EditableTextArea.tsx
│       ├── FigurePlaceholder.tsx
│       ├── AIWritingAssistantCard.tsx
│       └── AISuggestion.tsx
│
├── stores/                           # Zustand stores
│   ├── session-store.ts
│   ├── interview-store.ts
│   ├── workspace-store.ts
│   ├── report-store.ts
│   └── ui-store.ts
│
├── api/                              # API layer
│   ├── client.ts                     # Axios instance, interceptors
│   ├── queries/                      # React Query definitions
│   │   ├── sessions.ts
│   │   ├── interview.ts
│   │   ├── workspace.ts
│   │   ├── literature.ts
│   │   ├── report.ts
│   │   └── pdb.ts
│   ├── mutations/                    # Mutation hooks
│   │   ├── useCreateSession.ts
│   │   ├── useSubmitAnswer.ts
│   │   ├── useRunAnalysis.ts
│   │   ├── useUpdateSection.ts
│   │   └── useGenerateReport.ts
│   └── streams/                      # SSE hooks
│       ├── useAnalysisStream.ts
│       └── useReportStream.ts
│
├── models/                           # TypeScript interfaces & types
│   ├── session.ts
│   ├── interview.ts
│   ├── workspace.ts
│   ├── compound.ts
│   ├── literature.ts
│   ├── report.ts
│   ├── molstar.ts
│   └── api.ts                        # ApiError, pagination, envelopes
│
├── hooks/                            # Shared hooks
│   ├── useDebounce.ts
│   ├── useLocalStorage.ts
│   ├── useMediaQuery.ts
│   ├── useAutoSave.ts
│   └── useKeyboardShortcuts.ts
│
├── utils/                            # Utility functions
│   ├── formatters.ts                 # number, date, score formatting
│   ├── validators.ts                 # search query, compound ID validation
│   ├── cn.ts                         # classname merge utility
│   └── colors.ts                     # score-to-color mapping
│
├── styles/
│   ├── globals.css                   # CSS variables, resets
│   ├── tokens.css                    # Design tokens
│   └── animations.css
│
└── vendors/
    └── molstar/
        ├── molstar-init.ts           # Plugin initialization
        ├── molstar-commands.ts       # View commands (cartoon, surface, etc.)
        └── molstar-stream.ts         # Structure load from API
```

---

## 7. Mol* Integration Architecture

### 7.1 Overview

Mol* (MolStar) is integrated as a headless WebGL viewer within a React wrapper. The viewer lifecycle is managed outside React's render cycle to maintain performance.

### 7.2 Architecture Diagram

```
┌──────────────────────────────────────────────────┐
│                  MolStarProvider                   │
│  (React context, singleton plugin instance)       │
│                                                    │
│  ┌──────────────────────────────────────┐         │
│  │         MolStarPlugin Instance       │         │
│  │  (MolStarPlugin.create)              │         │
│  │                                       │         │
│  │  ┌──────────┐  ┌──────────────────┐  │         │
│  │  │  Canvas  │  │  Built-in UI     │  │         │
│  │  │  (3D)    │  │  (minimal:      │  │         │
│  │  │           │  │   sequence,     │  │         │
│  │  │           │  │   structure)    │  │         │
│  │  └──────────┘  └──────────────────┘  │         │
│  │                                       │         │
│  │  ┌──────────────────────────────────┐ │         │
│  │  │      State / Commands            │ │         │
│  │  │  loadStructure(pdbId)            │ │         │
│  │  │  setRepresentation(type)         │ │         │
│  │  │  highlightResidues(ids)          │ │         │
│  │  │  setCamera(position)             │ │         │
│  │  │  screenshot(): Blob              │ │         │
│  │  └──────────────────────────────────┘ │         │
│  └──────────────────────────────────────┘         │
│                                                    │
│  Exposes via React context:                        │
│  ┌──────────────────────────────────────┐         │
│  │  molstar: MolStarController          │         │
│  │  state: MolStarViewerState           │         │
│  │  dispatch: (action) => void          │         │
│  └──────────────────────────────────────┘         │
└──────────────────────────────────────────────────┘
```

### 7.3 Component Integration

```
<MolStarViewerCard>
├── <MolStarProvider>                  // wraps entire viewer section
│   ├── <MolStarControls />            // outside canvas, React-rendered
│   │   ├── FullscreenButton
│   │   ├── ScreenshotButton
│   │   ├── ResetViewButton
│   │   └── RepresentationToggle (cartoon | surface | stick)
│   ├── <MolStarCanvas />             // the <canvas> element, ref-bound
│   └── <MolStarOverlay />             // loading skeleton, error state
```

### 7.4 MolStarController Interface

```typescript
interface MolStarController {
  // Lifecycle
  init(canvas: HTMLCanvasElement): Promise<void>;
  dispose(): void;

  // Structure loading
  loadStructure(pdbId: PdbId, options?: LoadOptions): Promise<void>;
  loadStructureFromBlob(data: ArrayBuffer, format: 'pdb' | 'mmcif'): Promise<void>;
  unloadStructure(): void;

  // Visual
  setRepresentation(type: RepresentationType): void;
  setColorScheme(scheme: ColorScheme): void;
  showLigand(visible: boolean): void;
  showWater(visible: boolean): void;
  showHydrogens(visible: boolean): void;
  setBackgroundColor(color: string): void;

  // Interaction
  highlightResidues(residueIds: string[]): void;
  focusOnResidues(residueIds: string[]): void;
  measureDistance(residueA: string, residueB: string): Promise<number>;

  // Camera
  setCamera(position: CameraPosition): void;
  resetCamera(): void;
  getCamera(): CameraPosition;

  // Output
  screenshot(): Promise<Blob>;
  getState(): MolStarViewerState;

  // Progress
  onProgress(callback: (progress: number) => void): void;
  onLoad(callback: () => void): void;
  onError(callback: (error: Error) => void): void;
}
```

### 7.5 Lifecycle

```
1. Component mounts
2. MolStarProvider.create() → initializes plugin (synchronous)
3. MolStarCanvas ref assigned → canvas element available
4. MolStarController.init(canvas) → bootstraps WebGL context
5. pdbId changes → controller.loadStructure(id)
   ├── Fetch PDB from /api/v2/pdb/:id/structure
   ├── Parse with molstar model
   ├── Apply default representation (cartoon + ligand stick)
   └── Emit 'loaded' event
6. User interacts via MolStarControls → controller.setRepresentation(...)
7. User selects compound → controller.focusOnResidues([...])
8. Component unmounts → controller.dispose()
```

### 7.6 Loading States

```
┌─────────────────────────┐
│   Initial (no PDB)      │  → Show overlay: "Mol* 3D Viewer"
│                         │     "Interactive protein-ligand..."
│                         │     Tags: target, PDB, compound
├─────────────────────────┤
│   Loading (fetching)    │  → Show spinner + progress bar
│                         │     "Loading structure from PDB..."
├─────────────────────────┤
│   Loaded                │  → Show 3D canvas
│                         │     Overlay hidden
│                         │     Controls visible
├─────────────────────────┤
│   Error                 │  → Show error state
│                         │     "Failed to load structure"
│                         │     Retry button
└─────────────────────────┘
```

### 7.7 Performance Considerations

- Canvas is rendered outside React reconciliation (ref-based)
- Structure data cached via React Query with `staleTime: Infinity`
- PDB binary (`.bcif`) preferred over text for size
- WebGL context preserved on tab switch (no re-init)
- Screenshots: use `canvas.toBlob()` via offscreen rendering
- Memory: `controller.dispose()` on unmount to release GPU resources

---

## 8. Report Generation Architecture

### 8.1 Process Flow

```
Session completes
       │
       ▼
User navigates to /report/:sessionId
       │
       ▼
1. Load existing sections from API
   │ GET /api/v2/report/:id/sections
   │
   ▼
2. Render outline (left) + editor (center) + AI suggestions (right)
   │
   ▼
3. User edits sections (auto-save every 30s)
   │ PATCH /api/v2/report/:id/sections/:sid
   │
   ▼
4. User clicks "AI Write"
   │ POST /api/v2/report/:id/ai-write
   │ {
   │   sectionId: string,
   │   context: { objective, target, rankings, literature },
   │   style: 'academic' | 'concise' | 'detailed'
   │ }
   │ → Returns SSE stream of generated text
   │
   ▼
5. AI streaming response rendered incrementally
   │ Text token appended to section content
   │ Cursor remains editable during stream
   │
   ▼
6. User accepts/rejects AI suggestions
   │ PATCH /api/v2/report/:id/suggestions/:sid
   │
   ▼
7. "Generate Full Report" → stitches all sections
   │ POST /api/v2/report/:id/generate
   │ → Returns ReportDocument
   │
   ▼
8. Export: PDF / DOCX / HTML
   │ POST /api/v2/report/:id/export?format=pdf
```

### 8.2 Editor State Machine

```
                    ┌─────────┐
                    │  Idle   │
                    └────┬────┘
                         │ user types
                         ▼
                    ┌─────────┐
              ┌─────│  Dirty  │─────┐
              │     └────┬────┘     │
              │          │ 30s      │ user presses Ctrl+S
              │          ▼          │
              │     ┌──────────┐    │
              │     │  Saving  │    │
              │     └────┬─────┘    │
              │          │ saved    │
              │          ▼          │
              │     ┌─────────┐     │
              └────→│  Idle   │←────┘
                    └─────────┘
                         │ user clicks "AI Write"
                         ▼
                    ┌──────────┐
                    │ AI Stream│ ← SSE text tokens arriving
                    │  Writing │
                    └────┬─────┘
                         │ stream complete
                         ▼
                    ┌─────────┐
                    │  Dirty  │ (user can edit during stream too)
                    └─────────┘
```

### 8.3 Section Content Model

```
Section content is stored as a list of ContentBlock:

type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'figure'; figureId: string; caption: string }
  | { type: 'table'; tableId: string; caption: string }
  | { type: 'citation'; citationId: string; inline: boolean }
  | { type: 'list'; items: string[]; ordered: boolean }

Sections are serialized as ProseMirror JSON (rich text)
to support structured editing without HTML injection.

Storage: JSON Column in report_sections table
Transport: ContentBlock[] in API responses
Editor: ProseMirror or TipTap headless editor
```

### 8.4 AI Suggestion Pipeline

```
1. User opens section
       │
       ▼
2. Frontend fires POST /api/v2/report/:id/suggestions
   Payload: { sectionId, content, sessionContext }
       │
       ▼
3. Backend AI returns AISuggestion[]
   Each suggestion has: type, text, actionLabel
       │
       ▼
4. Suggestions rendered in right sidebar
       │
       ▼
5. User click "Accept":
   → Apply suggestion to content
   → PATCH suggestion status to 'accepted'
   → Recalculate suggestions? (optional, debounced)

6. User click "Dismiss":
   → PATCH suggestion status to 'dismissed'
   → Remove from UI
```

### 8.5 Export Pipeline

```
"Export PDF" click
       │
       ▼
POST /api/v2/report/:id/export?format=pdf
       │
       ├── Backend gathers all sections
       ├── Renders via headless LaTeX → PDF
       │   (or puppeteer for HTML→PDF)
       │
       ▼
Response: Binary PDF stream
  Content-Type: application/pdf
  Content-Disposition: attachment; filename="BioPharmaAI_Report.pdf"
       │
       ▼
Frontend: receive blob, trigger browser download
```

---

## 9. AI Conversation State Flow

### 9.1 Interview Finite State Machine

```
                    ┌──────────────┐
                    │  INITIALIZED  │  ← createSession()
                    └──────┬───────┘
                           │ POST /interview/init
                           ▼
                    ┌──────────────┐
              ┌────→│  AWAITING     │ ← AI asks question with options
              │     │  USER_INPUT   │
              │     └──────┬───────┘
              │            │ user clicks option OR types free text
              │            ▼
              │     ┌──────────────┐
              │     │  PROCESSING   │ ← POST /interview/respond
              │     │  (loading)    │
              │     └──────┬───────┘
              │            │ response received
              │            ▼
              │     ┌──────────────┐
              │     │  HAS_MORE     │─── step < 4 ─────┐
              │     │  QUESTIONS    │                  │
              │     └──────┬───────┘                  │
              │            │ no more questions          │
              │            ▼                           │
              │     ┌──────────────┐                   │
              │     │  CONTEXT      │                   │
              │     │  COMPLETE     │                   │
              │     └──────┬───────┘                   │
              │            │                           │
              │            ▼                           │
              │     ┌──────────────┐                   │
              │     │  REDIRECTING  │──→ /workspace/:id │
              │     └──────────────┘                   │
              └────────────────────────────────────────┘
                        (back only via "Go Back" action)
```

### 9.2 Step Progression

```
Step 0: RESEARCH_OBJECTIVE
   AI: "Let's start with your research objective."
   Options: Discovery | Optimization | Mechanism | ADMET

Step 1: THERAPEUTIC_AREA + TARGET_CLASS
   AI: "What therapeutic area and target class?"
   Options: Kinase | GPCR | Ion Channel | PPI | Other

Step 2: SPECIFIC_TARGET
   AI: "Which specific target protein?"
   Options: (dynamic, based on previous selections)
   Free-text: user can type any target name

Step 3: METHOD_SELECTION
   AI: "Which approach would you like to use?"
   Options: Virtual Screening | Fragment-Based | AI De Novo | Hit Expansion

Step 4: CONFIGURATION
   AI: "Configure analysis parameters."
   Options: Library selection, scoring function, exhaustiveness
   (last step → redirect to workspace)
```

### 9.3 Context Accumulation

```
InterviewStore.contextMap grows with each step:

{
  "objective": "discovery",
  "therapeutic_area": "oncology",
  "target_class": "kinase",
  "target_name": "EGFR T790M",
  "method": "virtual_screening",
  "library": "BioPharma Internal Library (12,400 cmpds)",
  "scoring_function": "AutoDock Vina + AI correction",
  "exhaustiveness": "16"
}

Each step cannot be reduced — user can only go forward.
"Back" is handled by replaying steps from store (no network).
```

### 9.4 Error Recovery

```
Scenario: API call fails during interview step

1. PROCESSING state → error response
2. Transition to AWAITING_USER_INPUT (same step)
3. Show inline error: "Failed to process. Please try again."
4. Option cards remain interactive
5. Automatic retry: disabled (user-initiated only)

Scenario: Network lost during conversation

1. Chat messages cached in InterviewStore
2. Show offline indicator in header
3. On reconnect: POST /interview/respond with last answer
4. AI returns next question (idempotent — server tracks step)
```

### 9.5 Sidebar Context Sync

```
The InterviewSidebar displays:

context-summary:
  - Objective      ← contextMap["objective"]
  - Target         ← contextMap["target_name"]
  - Therapeutic    ← contextMap["therapeutic_area"]
  - Target Class   ← contextMap["target_class"]
  - Method         ← contextMap["method"] (after step 3)
  - PDB            ← contextMap["pdb_template"] (after step 3)

available-data:
  - Libraries      ← from server, refreshed on step 2
  - Structures     ← from server, refreshed on step 2
  - Literature     ← from server, refreshed on step 2

Each context row updates reactively as InterviewStore.contextMap
changes. Rows without values show "—" placeholder.
```

---

## Appendix A: Technology Stack

| Concern | Choice |
|---|---|
| Framework | React 19, TypeScript 5.x |
| Build tool | Vite 6 |
| Routing | React Router v7 (file-based) |
| State (client) | Zustand 5 |
| State (server) | TanStack Query v5 |
| HTTP client | Axios 1.x |
| Real-time | Server-Sent Events (manual EventSource) |
| Styling | Tailwind CSS v4 (utility-first) |
| Editor (report) | TipTap (ProseMirror-based) |
| 3D viewer | Mol* (molstar/lib) |
| Testing | Vitest + Playwright |
| Linting | Biome (formatter + linter) |
| Package mgr | pnpm 9 |

## Appendix B: Key Design Decisions

| ID | Decision | Rationale |
|---|---|---|
| D1 | Zustand over Redux | Smaller bundle, simpler API, sufficient for this scale; no middleware needed |
| D2 | SSE over WebSocket | Unidirectional server→client streaming is sufficient; no bidirectional messaging needed for analysis/report progress |
| D3 | TipTap over raw contentEditable | Structured document model (JSON), extension ecosystem (citations, math), collaborative-ready |
| D4 | Mol* ref-backed outside React render | 3D canvas performance would degrade if React re-rendered the scene tree |
| D5 | Feature-based folder structure | Scales better than type-based (components/hooks/utils split) for a team of 4-6 frontend engineers |
| D6 | Server-side PDF rendering | Ensures consistent output (LaTeX templates), no client-side library dependency, supports complex layouts |
| D7 | Interview state on both client + server | Client store enables instant UI; server store provides recovery on refresh |

---

*End of specification.*
