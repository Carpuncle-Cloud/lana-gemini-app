export type ComponentScope = 'agent' | 'skill' | 'connector';
export type OperationalStatus = 'OPERATIONAL' | 'OFFLINE' | 'BLOCKED' | 'TESTED';
export type VerificationStatus = 'LIVE_VERIFIED' | 'OFFLINE_VERIFIED' | 'UNVERIFIED';

export interface ImplementationStep {
  id: string;
  label: string;
  done: boolean;
}

export interface DecisionRecord {
  id: string;
  title: string;
  scope: string;
  status: 'ACTIVE' | 'PROPOSED' | 'SUPERSEDED';
  decision: string;
  rationale: string;
  positiveConsequences: string[];
  negativeConsequences: string[];
  implementationSteps: ImplementationStep[];
  example?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryComponent {
  id: string;
  name: string;
  scope: ComponentScope;
  provider: string;
  version: string;
  dependencies: string[];
  description: string;
  personality?: string;
  goals?: string[];
  portraitUrl?: string;
  memories?: string[];
}

export interface StateComponent {
  id: string;
  status: OperationalStatus;
  verification: VerificationStatus;
  mood?: string;
  activeGoal?: string;
  lastUpdatedAt: string;
  updatedBy: string;
}

export interface CanonicalStateFile {
  schemaVersion: string;
  canonicalPath: string;
  revision: number;
  updatedAt: string;
  updatedBy: string;
  conflicts: Record<string, string>;
  ovhProvider: {
    enabled: boolean;
    endpoint: string;
    storeDefault: boolean;
    approvedDataClasses: string[];
    liveRouterTest: 'NOT_RUN' | 'PASSED' | 'BLOCKED';
  };
  components: Record<string, StateComponent>;
}

export interface StudioTurn {
  id: string;
  timestamp: string;
  speakerId: string;
  speakerName: string;
  role: 'player' | 'agent' | 'system';
  text: string;
  mood?: string;
  memoryDelta?: string;
}

export interface CanonicalMemoryFile {
  schemaVersion: string;
  canonicalPath: string;
  revision: number;
  updatedAt: string;
  components: Record<string, MemoryComponent>;
  worldContext: {
    sceneTitle: string;
    sceneSummary: string;
    atmosphere: string;
    turnCount: number;
  };
  chatHistory: StudioTurn[];
}

export interface WriterLock {
  lockId: string;
  holder: string;
  acquiredAt: string;
  expiresAt: string;
  expectedRevision: number;
  operation: string;
}

export interface AuditEntry {
  seq: number;
  timestamp: string;
  requestId: string;
  action: string;
  actor: string;
  revisionBefore: number;
  revisionAfter: number;
  targetPath: string;
  status: 'COMMITTED' | 'REJECTED' | 'LOCKED' | 'RELEASED';
  details: string;
  latencyMs?: number;
  tokenUsage?: {
    promptTokens: number;
    candidateTokens: number;
    totalTokens: number;
  };
}

export interface LegacyFileInfo {
  path: string;
  status: 'HISTORICAL';
  canonicalSource: string;
  readOnly: boolean;
  lastCheckedAt: string;
}

export interface RoadmapPhase {
  phase: number;
  goal: string;
  status: 'Offen' | 'In Umsetzung' | 'Verifiziert';
  notes: string;
}

export interface OvhPolicyCaseResult {
  id: string;
  name: string;
  expectedDecision: 'ALLOW' | 'DENY';
  actualDecision: 'ALLOW' | 'DENY';
  passed: boolean;
  reason: string;
  telemetryRedacted: boolean;
}

export interface OvhBlocker {
  priority: 'P0' | 'P1';
  description: string;
  status: 'OPEN' | 'MITIGATED_OFFLINE';
}

export interface LanaSnapshot {
  state: CanonicalStateFile;
  memory: CanonicalMemoryFile;
  decisions: DecisionRecord[];
  activeLock: WriterLock | null;
  auditLog: AuditEntry[];
  legacyFiles: LegacyFileInfo[];
  roadmap: RoadmapPhase[];
  ovhStatus: {
    changesApplied: boolean;
    remoteChangesApplied: boolean;
    liveRouterTest: string;
    endpoint: string;
    blockers: OvhBlocker[];
  };
  endpoints: Array<{ label: string; url: string; category: string }>;
}
