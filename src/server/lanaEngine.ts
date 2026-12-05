import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  AuditEntry,
  CanonicalMemoryFile,
  CanonicalStateFile,
  ComponentScope,
  DecisionRecord,
  LegacyFileInfo,
  OperationalStatus,
  OvhPolicyCaseResult,
  RoadmapPhase,
  StudioTurn,
  VerificationStatus,
  WriterLock,
} from '../types/lana';

const WORKSPACE_ROOT = process.cwd();

function resolveSafePath(...segments: string[]): string {
  const resolved = path.resolve(WORKSPACE_ROOT, ...segments);
  const rootWithSep = WORKSPACE_ROOT.endsWith(path.sep) ? WORKSPACE_ROOT : WORKSPACE_ROOT + path.sep;
  if (!resolved.startsWith(rootWithSep)) {
    throw new Error(`Path traversal blocked: ${resolved}`);
  }
  return resolved;
}

const PATHS = {
  stateCurrent: resolveSafePath('config', 'state', 'current.json'),
  memoryCurrent: resolveSafePath('config', 'memory', 'current.json'),
  decisions: resolveSafePath('config', 'decisions', 'decisions.json'),
  legacyStateMaster: resolveSafePath('STATE', 'master.json'),
  legacyConfigMaster: resolveSafePath('config', 'lana-master-state.json'),
  activeWriterLock: resolveSafePath('audit', 'active-writer.lock'),
  auditLog: resolveSafePath('audit', 'audit-log.json'),
};

function ensureDir(filePath: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function atomicWriteJson(filePath: string, data: unknown) {
  ensureDir(filePath);
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function readJsonSafe<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as T;
}

const INITIAL_DECISIONS: DecisionRecord[] = [
  {
    id: 'DEC-20261204-001',
    title: 'Kanonischer Master-State',
    scope: 'architecture',
    status: 'ACTIVE',
    decision:
      'Der einzige operative Betriebszustand von Lana KI wird in config/state/current.json geführt. Alle anderen State-Dateien gelten als HISTORICAL, Spiegel, Export oder Backup und sind niemals Quelle für Schreiboperationen (insbesondere STATE/master.json und config/lana-master-state.json).',
    rationale:
      'Die Dokumentation nennt unterschiedliche Revisionen und mehrere konkurrierende State-Quellen. Solange keine eindeutige Quelle existiert, können Memory Engine, Audit und Orchestrator keinen konsistenten Zustand verwenden.',
    positiveConsequences: [
      'Eindeutige Wahrheit',
      'Vereinfachte Agentenlogik',
      'Konflikt C-REV kann geschlossen werden',
    ],
    negativeConsequences: ['Migration historischer Dateien erforderlich'],
    implementationSteps: [
      { id: 'step-1', label: 'State-Schema produktiv speichern', done: true },
      { id: 'step-2', label: 'config/state/current.json anlegen', done: true },
      { id: 'step-3', label: 'Altdateien auf HISTORICAL setzen', done: true },
      { id: 'step-4', label: 'Readback dokumentieren', done: false },
    ],
    createdAt: '2026-12-04T07:50:00Z',
    updatedAt: '2026-12-04T07:50:00Z',
  },
  {
    id: 'DEC-20261204-002',
    title: 'Multi-Writer-Modell mit zentralem Locking',
    scope: 'architecture',
    status: 'ACTIVE',
    decision:
      'Lana KI verwendet ein Multi-Agent-Modell mit vielen Lesern (Copilot, Claude, Gemini, ChatGPT, Codex, zukünftige Lana-Agenten) und genau einem aktiven Schreiber über audit/active-writer.lock. Jede Schreiboperation: 1. Lock anfordern, 2. Revision prüfen, 3. atomar schreiben, 4. Audit aktualisieren, 5. Lock freigeben.',
    rationale:
      'Die Zielarchitektur fordert gemeinsame Wissensnutzung mehrerer KI-Anbieter. Gleichzeitig nennt das Handbuch die Single-Writer-Regel als Sicherheitsprinzip. Beides wird durch technisches Locking vereint.',
    positiveConsequences: [
      'Keine konkurrierenden Änderungen',
      'Mehrere KIs können kooperieren',
      'Audit bleibt nachvollziehbar',
    ],
    negativeConsequences: ['Lock-Verwaltung muss implementiert werden'],
    implementationSteps: [
      { id: 'step-1', label: 'Lock-Datei audit/active-writer.lock einführen', done: true },
      { id: 'step-2', label: 'Revisionsprüfung vor jedem Schreibzugriff erzwingen', done: true },
      { id: 'step-3', label: 'Atomare Write-Pipeline + Audit-Append prüfen', done: true },
    ],
    createdAt: '2026-12-04T07:50:00Z',
    updatedAt: '2026-12-04T07:50:00Z',
  },
  {
    id: 'DEC-20261204-003',
    title: 'Hybrides Registry-Modell für Agenten, Skills und Connectoren',
    scope: 'architecture',
    status: 'ACTIVE',
    decision:
      'Agenten, Skills und Connectoren werden aufgeteilt: Dauerhafte Eigenschaften (Name, Typ, Provider, Version, Abhängigkeiten, Beschreibung) liegen in config/memory/current.json. Aktuelle Betriebszustände (online, offline, blocked, tested, operational) liegen in config/state/current.json. Keine separate Registry-Datenbank.',
    rationale:
      'Die Dokumentation beschreibt bereits die Trennung zwischen dauerhaften Fakten (Memory) und Betriebszuständen (State). Das offene Registry-Thema wird dadurch ohne zusätzliche Komplexität gelöst.',
    positiveConsequences: [
      'Kein zusätzlicher Registry-Ordner',
      'Architektur bleibt einfach',
      'Memory und State behalten klare Rollen',
    ],
    negativeConsequences: ['Komponenten müssen an zwei Stellen aktualisiert werden'],
    example:
      'Memory: { "id": "COMP-AGENT-GCP", "name": "Agent-GCP", "scope": "agent" } | State: { "id": "COMP-AGENT-GCP", "status": "OPERATIONAL", "verification": "LIVE_VERIFIED" }',
    implementationSteps: [
      { id: 'step-1', label: 'Registry-Konflikt schließen', done: true },
      { id: 'step-2', label: 'Memory-Schema erweitern', done: true },
      { id: 'step-3', label: 'State-Schema nutzen', done: true },
      { id: 'step-4', label: 'Komponentenmigration durchführen', done: false },
    ],
    createdAt: '2026-12-04T07:50:00Z',
    updatedAt: '2026-12-04T07:50:00Z',
  },
];

const INITIAL_MEMORY: CanonicalMemoryFile = {
  schemaVersion: '1.0.0',
  canonicalPath: 'config/memory/current.json',
  revision: 1,
  updatedAt: '2026-12-04T07:50:00Z',
  components: {
    'COMP-AGENT-GCP': {
      id: 'COMP-AGENT-GCP',
      name: 'Agent-GCP',
      scope: 'agent',
      provider: 'Google Cloud / Gemini',
      version: '2.4.0',
      dependencies: ['COMP-CONN-GEMINI-SDK'],
      description: 'Infrastruktur- und Cloud-Run-Orchestrierungsagent für Lana KI.',
    },
    'COMP-AGENT-ORCHESTRATOR': {
      id: 'COMP-AGENT-ORCHESTRATOR',
      name: 'Multi-Agent-Orchestrator',
      scope: 'agent',
      provider: 'Lana Core',
      version: '1.2.0',
      dependencies: ['COMP-SKILL-CONTEXT-ENGINE', 'COMP-CONN-GEMINI-SDK'],
      description: 'Nachrichtenbus und Turn-Koordinator zwischen Spieler und KI-Charakteren.',
    },
    'COMP-CHAR-ELENA': {
      id: 'COMP-CHAR-ELENA',
      name: 'Elena',
      scope: 'agent',
      provider: 'Gemini Multi-Agent Core',
      version: '1.0.0',
      dependencies: ['COMP-SKILL-CONTEXT-ENGINE', 'COMP-SKILL-GRAPHICS-PIPELINE'],
      description: 'Architektin mit ruhiger Beobachtungsgabe; achtet auf Zwischentöne und gemeinsame Erinnerungen.',
      personality: 'Ruhig, aufmerksam, reflektiert, subtil humorvoll. Reagiert ehrlich auf Widersprüche im Gespräch.',
      goals: ['Den gemeinsamen Abend im Atelier authentisch gestalten', 'Herausfinden, was den Spieler wirklich bewegt'],
      portraitUrl: '/src/assets/images/character_elena_portrait_1796399511472.jpg',
      memories: [
        'Erinnert sich an den ersten verregneten Kaffee am Eckfenster des Ateliers.',
        'Schätzt direkte Fragen mehr als ausweichende Floskeln.',
      ],
    },
    'COMP-CHAR-MIRA': {
      id: 'COMP-CHAR-MIRA',
      name: 'Mira',
      scope: 'agent',
      provider: 'Gemini Multi-Agent Core',
      version: '1.0.0',
      dependencies: ['COMP-SKILL-CONTEXT-ENGINE', 'COMP-SKILL-GRAPHICS-PIPELINE'],
      description: 'Spontane Szenografin und Fotografin; bringt Energie, Neugier und kreative Impulse in die Szene.',
      personality: 'Warmherzig, neugierig, impulsiv, neigt zu spontanen Ideen und neckt Elena gelegentlich.',
      goals: ['Ein gemeinsames Wochenendprojekt anstoßen', 'Die Stimmung im Raum auflockern'],
      portraitUrl: '/src/assets/images/character_mira_portrait_1796399512077.jpg',
      memories: [
        'Hat gestern ihre analoge Mittelformatkamera im Atelier vergessen.',
        'Reagiert begeistert, wenn jemand neue Orte oder Musik vorschlägt.',
      ],
    },
    'COMP-CHAR-SORA': {
      id: 'COMP-CHAR-SORA',
      name: 'Sora',
      scope: 'agent',
      provider: 'Gemini Multi-Agent Core',
      version: '1.0.0',
      dependencies: ['COMP-SKILL-CONTEXT-ENGINE', 'COMP-SKILL-GRAPHICS-PIPELINE'],
      description: 'Analytische Sounddesignerin; verbindet feines Gespür für Atmosphäre mit klaren Prinzipien.',
      personality: 'Gelassen, präzise, loyal, beobachtet Gruppendynamiken bevor sie eingreift.',
      goals: ['Einen stimmigen Klangentwurf für die nächste Ausstellung testen', 'Ehrliche Balance zwischen Mira und Elena halten'],
      portraitUrl: '/src/assets/images/character_sora_portrait_1796399511503.jpg',
      memories: [
        'Hat gerade eine Aufnahme von spätabendlichem Regen auf Metalldächern gemastert.',
        'Merkt sofort, wenn jemand im Gespräch etwas verschweigt.',
      ],
    },
    'COMP-SKILL-CONTEXT-ENGINE': {
      id: 'COMP-SKILL-CONTEXT-ENGINE',
      name: 'Kontext-Engine',
      scope: 'skill',
      provider: 'Lana Core',
      version: '1.1.0',
      dependencies: [],
      description: 'Hält Gesprächs-, Welt- und Beziehungszustand dynamisch ohne statische Dialogbäume aktuell.',
    },
    'COMP-SKILL-GRAPHICS-PIPELINE': {
      id: 'COMP-SKILL-GRAPHICS-PIPELINE',
      name: 'Grafik-Pipeline',
      scope: 'skill',
      provider: 'Lana Visual Engine',
      version: '1.0.0',
      dependencies: ['COMP-CONN-GEMINI-SDK'],
      description: 'Steuert visuell konsistente Charakterporträts und Szenenbilder aus dem Kontext.',
    },
    'COMP-CONN-GEMINI-SDK': {
      id: 'COMP-CONN-GEMINI-SDK',
      name: 'Gemini & OpenAI-Kompatibilitäts-Gateway',
      scope: 'connector',
      provider: 'Google AI Studio / @google/genai',
      version: '1.34.0',
      dependencies: [],
      description: 'Serverseitiger Transport für Gemini-Modelle und OpenAI-kompatible Chat-Completions.',
    },
    'COMP-CONN-MCP-GATEWAY': {
      id: 'COMP-CONN-MCP-GATEWAY',
      name: 'Lana MCP Gateway',
      scope: 'connector',
      provider: 'gateway.lana-ki.de',
      version: '0.9.4',
      dependencies: [],
      description: 'Externer MCP-Endpunkt für Multi-Agent-Werkzeuge und Webhook-Anbindung.',
    },
    'COMP-CONN-OVH-AI': {
      id: 'COMP-CONN-OVH-AI',
      name: 'OVHcloud AI Endpoints (Kepler)',
      scope: 'connector',
      provider: 'OVHcloud',
      version: '0.1.0-draft',
      dependencies: ['COMP-CONN-GEMINI-SDK'],
      description: 'Optionaler, standardmäßig deaktivierter OpenAI-kompatibler Provider (Read-Only-Übergabe).',
    },
  },
  worldContext: {
    sceneTitle: 'Abend im Atelier Nord',
    sceneSummary:
      'Später Nachmittag im lichtdurchfluteten Studio. Auf dem großen Holztisch liegen Skizzen, eine analoge Kamera und zwei halbvolle Espressotassen. Alle Inhalte entstehen dynamisch aus dem Gespräch.',
    atmosphere: 'Ruhig, konzentriert, offen für neue Wendungen',
    turnCount: 1,
  },
  chatHistory: [
    {
      id: 'turn-init-1',
      timestamp: '2026-12-04T07:50:00Z',
      speakerId: 'COMP-CHAR-ELENA',
      speakerName: 'Elena',
      role: 'agent',
      mood: 'Aufmerksam',
      text: 'Du bist genau rechtzeitig zurück. Mira sucht schon nach ihren Kontaktbögen, und Sora testet draußen noch den Regen-Loop. Worüber hast du auf dem Weg hierher nachgedacht?',
    },
  ],
};

const INITIAL_STATE: CanonicalStateFile = {
  schemaVersion: '1.0.0',
  canonicalPath: 'config/state/current.json',
  revision: 1,
  updatedAt: '2026-12-04T07:50:00Z',
  updatedBy: 'Lana-Bootstrap',
  conflicts: {
    'C-REV': 'CLOSED (DEC-20261204-001)',
    'C-MULTI-WRITER': 'CLOSED (DEC-20261204-002)',
    'C-REGISTRY': 'CLOSED (DEC-20261204-003)',
  },
  ovhProvider: {
    enabled: false,
    endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
    storeDefault: false,
    approvedDataClasses: ['PUBLIC', 'INTERNAL_NON_PII'],
    liveRouterTest: 'NOT_RUN',
  },
  components: {
    'COMP-AGENT-GCP': {
      id: 'COMP-AGENT-GCP',
      status: 'OPERATIONAL',
      verification: 'LIVE_VERIFIED',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-AGENT-ORCHESTRATOR': {
      id: 'COMP-AGENT-ORCHESTRATOR',
      status: 'OPERATIONAL',
      verification: 'LIVE_VERIFIED',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-CHAR-ELENA': {
      id: 'COMP-CHAR-ELENA',
      status: 'OPERATIONAL',
      verification: 'LIVE_VERIFIED',
      mood: 'Aufmerksam',
      activeGoal: 'Den gemeinsamen Abend im Atelier authentisch gestalten',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-CHAR-MIRA': {
      id: 'COMP-CHAR-MIRA',
      status: 'OPERATIONAL',
      verification: 'LIVE_VERIFIED',
      mood: 'Neugierig',
      activeGoal: 'Ein gemeinsames Wochenendprojekt anstoßen',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-CHAR-SORA': {
      id: 'COMP-CHAR-SORA',
      status: 'OPERATIONAL',
      verification: 'LIVE_VERIFIED',
      mood: 'Gelassen',
      activeGoal: 'Klangentwurf für die nächste Ausstellung testen',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-SKILL-CONTEXT-ENGINE': {
      id: 'COMP-SKILL-CONTEXT-ENGINE',
      status: 'OPERATIONAL',
      verification: 'LIVE_VERIFIED',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-SKILL-GRAPHICS-PIPELINE': {
      id: 'COMP-SKILL-GRAPHICS-PIPELINE',
      status: 'TESTED',
      verification: 'OFFLINE_VERIFIED',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-CONN-GEMINI-SDK': {
      id: 'COMP-CONN-GEMINI-SDK',
      status: 'OPERATIONAL',
      verification: 'LIVE_VERIFIED',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-CONN-MCP-GATEWAY': {
      id: 'COMP-CONN-MCP-GATEWAY',
      status: 'TESTED',
      verification: 'OFFLINE_VERIFIED',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
    'COMP-CONN-OVH-AI': {
      id: 'COMP-CONN-OVH-AI',
      status: 'OFFLINE',
      verification: 'OFFLINE_VERIFIED',
      lastUpdatedAt: '2026-12-04T07:50:00Z',
      updatedBy: 'Lana-Bootstrap',
    },
  },
};

const INITIAL_AUDIT: AuditEntry[] = [
  {
    seq: 1,
    timestamp: '2026-12-04T07:50:00Z',
    requestId: 'req-bootstrap-001',
    action: 'CANONICAL_STATE_INIT',
    actor: 'Lana-Bootstrap',
    revisionBefore: 0,
    revisionAfter: 1,
    targetPath: 'config/state/current.json',
    status: 'COMMITTED',
    details: 'DEC-20261204-001/002/003 angewendet; Altdateien auf HISTORICAL gesetzt.',
  },
];

const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: 0,
    goal: 'Server-Grundgerüst, PowerShell-Automatisierung und Skript-Deployment',
    status: 'In Umsetzung',
    notes: 'Express-Server, atomares State-Locking und Read-Only-Audit aktiv.',
  },
  {
    phase: 1,
    goal: 'Ein KI-Charakter mit Persönlichkeit, Gedächtnis und kontextbezogenen Antworten',
    status: 'Verifiziert',
    notes: 'Elena mit eigenem Gedächtnis und Zielen in config/memory/current.json aktiv.',
  },
  {
    phase: 2,
    goal: 'Grafik-Pipeline und konsistente Bilder',
    status: 'Verifiziert',
    notes: 'Konsistente Studio-Porträts für alle drei Hauptcharaktere verknüpft.',
  },
  {
    phase: 3,
    goal: 'Mehrere Figuren mit Dialogen untereinander',
    status: 'Verifiziert',
    notes: 'Autonome Gruppen-Reaktionen zwischen Elena, Mira und Sora über Multi-Agent-Orchestrator.',
  },
  {
    phase: 4,
    goal: 'Spielschleife mit vollständig kontextgesteuerten Inhalten',
    status: 'In Umsetzung',
    notes: 'Dynamische Szenenfortschreibung und Memory-Deltas ohne statische Vorlagen.',
  },
  {
    phase: 5,
    goal: 'Stabilität, Performance und automatischer Serverwechsel',
    status: 'Offen',
    notes: 'Optionaler OVHcloud-Provider weiterhin deaktiviert (Read-only-Übergabe).',
  },
];

export class LockConflictError extends Error {
  statusCode = 409;
  constructor(message: string) {
    super(message);
    this.name = 'LockConflictError';
  }
}

export class HistoricalWriteError extends Error {
  statusCode = 403;
  constructor(message: string) {
    super(message);
    this.name = 'HistoricalWriteError';
  }
}

export function ensureInitialized() {
  if (!fs.existsSync(PATHS.decisions)) {
    atomicWriteJson(PATHS.decisions, INITIAL_DECISIONS);
  }
  if (!fs.existsSync(PATHS.memoryCurrent)) {
    atomicWriteJson(PATHS.memoryCurrent, INITIAL_MEMORY);
  }
  if (!fs.existsSync(PATHS.stateCurrent)) {
    atomicWriteJson(PATHS.stateCurrent, INITIAL_STATE);
  }
  if (!fs.existsSync(PATHS.auditLog)) {
    atomicWriteJson(PATHS.auditLog, INITIAL_AUDIT);
  }
  if (!fs.existsSync(PATHS.legacyStateMaster)) {
    atomicWriteJson(PATHS.legacyStateMaster, {
      status: 'HISTORICAL',
      readOnly: true,
      canonicalSource: 'config/state/current.json',
      decisionRef: 'DEC-20261204-001',
      note: 'Veraltete State-Quelle. Schreibzugriffe sind verboten.',
      archivedAt: '2026-12-04T07:50:00Z',
    });
  }
  if (!fs.existsSync(PATHS.legacyConfigMaster)) {
    atomicWriteJson(PATHS.legacyConfigMaster, {
      status: 'HISTORICAL',
      readOnly: true,
      canonicalSource: 'config/state/current.json',
      decisionRef: 'DEC-20261204-001',
      note: 'Veraltete Konfigurationsquelle. Schreibzugriffe sind verboten.',
      archivedAt: '2026-12-04T07:50:00Z',
    });
  }
}

export function getActiveLock(): WriterLock | null {
  ensureInitialized();
  if (!fs.existsSync(PATHS.activeWriterLock)) {
    return null;
  }
  try {
    const lock = readJsonSafe<WriterLock>(PATHS.activeWriterLock);
    if (new Date(lock.expiresAt).getTime() <= Date.now()) {
      fs.unlinkSync(PATHS.activeWriterLock);
      return null;
    }
    return lock;
  } catch {
    return null;
  }
}

function appendAudit(entry: Omit<AuditEntry, 'seq' | 'timestamp'>): AuditEntry {
  const existing = readJsonSafe<AuditEntry[]>(PATHS.auditLog);
  const fullEntry: AuditEntry = {
    seq: (existing[existing.length - 1]?.seq || 0) + 1,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  const next = [...existing.slice(-79), fullEntry];
  atomicWriteJson(PATHS.auditLog, next);
  return fullEntry;
}

export function acquireLock(actor: string, operation: string, expectedRevision?: number): WriterLock {
  ensureInitialized();
  const cleanActor = actor.trim().slice(0, 64) || 'Lana-Orchestrator';
  const currentLock = getActiveLock();
  if (currentLock && currentLock.holder !== cleanActor) {
    appendAudit({
      requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
      action: 'LOCK_ACQUIRE_DENIED',
      actor: cleanActor,
      revisionBefore: getState().revision,
      revisionAfter: getState().revision,
      targetPath: 'audit/active-writer.lock',
      status: 'REJECTED',
      details: `Lock wird aktuell von "${currentLock.holder}" gehalten (${currentLock.operation}).`,
    });
    throw new LockConflictError(
      `Schreibsperre aktiv: "${currentLock.holder}" hält audit/active-writer.lock bis ${currentLock.expiresAt}.`
    );
  }

  const state = getState();
  if (typeof expectedRevision === 'number' && expectedRevision !== state.revision) {
    throw new LockConflictError(
      `Revisionskonflikt: erwartet Revision ${expectedRevision}, kanonisch ist Revision ${state.revision}.`
    );
  }

  const now = Date.now();
  const lock: WriterLock = {
    lockId: currentLock?.holder === cleanActor ? currentLock.lockId : `lock-${crypto.randomUUID().slice(0, 12)}`,
    holder: cleanActor,
    acquiredAt: new Date(now).toISOString(),
    expiresAt: new Date(now + 120_000).toISOString(),
    expectedRevision: state.revision,
    operation: operation.slice(0, 120),
  };

  atomicWriteJson(PATHS.activeWriterLock, lock);
  appendAudit({
    requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
    action: 'LOCK_ACQUIRED',
    actor: cleanActor,
    revisionBefore: state.revision,
    revisionAfter: state.revision,
    targetPath: 'audit/active-writer.lock',
    status: 'LOCKED',
    details: `Lock ${lock.lockId} für "${lock.operation}" erteilt.`,
  });
  return lock;
}

export function releaseLock(actor: string, lockId?: string): boolean {
  const current = getActiveLock();
  if (!current) return false;
  if (lockId && current.lockId !== lockId) {
    throw new LockConflictError(`Lock-ID stimmt nicht überein (aktiv: ${current.lockId}).`);
  }
  if (actor && current.holder !== actor) {
    throw new LockConflictError(`Nur Lock-Inhaber "${current.holder}" kann diesen Lock freigeben.`);
  }
  if (fs.existsSync(PATHS.activeWriterLock)) {
    fs.unlinkSync(PATHS.activeWriterLock);
  }
  const rev = getState().revision;
  appendAudit({
    requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
    action: 'LOCK_RELEASED',
    actor: current.holder,
    revisionBefore: rev,
    revisionAfter: rev,
    targetPath: 'audit/active-writer.lock',
    status: 'RELEASED',
    details: `Lock ${current.lockId} freigegeben.`,
  });
  return true;
}

export function withWriterLock<T>(
  actor: string,
  operation: string,
  expectedRevision: number | undefined,
  fn: (ctx: { lock: WriterLock; state: CanonicalStateFile; memory: CanonicalMemoryFile; decisions: DecisionRecord[] }) => T
): T {
  const preExisting = getActiveLock();
  const lock = acquireLock(actor, operation, expectedRevision);
  try {
    const state = getState();
    const memory = getMemory();
    const decisions = getDecisions();
    const result = fn({ lock, state, memory, decisions });
    return result;
  } finally {
    // Only auto-release if this call acquired a fresh lock (not if caller explicitly held it beforehand)
    if (!preExisting) {
      try {
        releaseLock(lock.holder, lock.lockId);
      } catch {}
    }
  }
}

export function getState(): CanonicalStateFile {
  ensureInitialized();
  return readJsonSafe<CanonicalStateFile>(PATHS.stateCurrent);
}

export function getMemory(): CanonicalMemoryFile {
  ensureInitialized();
  return readJsonSafe<CanonicalMemoryFile>(PATHS.memoryCurrent);
}

export function getDecisions(): DecisionRecord[] {
  ensureInitialized();
  return readJsonSafe<DecisionRecord[]>(PATHS.decisions);
}

export function getAuditLog(): AuditEntry[] {
  ensureInitialized();
  return readJsonSafe<AuditEntry[]>(PATHS.auditLog);
}

export function updateComponentState(params: {
  actor: string;
  componentId: string;
  status: OperationalStatus;
  verification: VerificationStatus;
  expectedRevision?: number;
}) {
  return withWriterLock(
    params.actor,
    `State-Update ${params.componentId} -> ${params.status}`,
    params.expectedRevision,
    ({ state, memory }) => {
      if (!memory.components[params.componentId]) {
        throw new Error(`Unbekannte Komponente im Memory: ${params.componentId}`);
      }
      const prevRev = state.revision;
      const nextRev = prevRev + 1;
      const now = new Date().toISOString();
      const existing = state.components[params.componentId] || {
        id: params.componentId,
        status: params.status,
        verification: params.verification,
        lastUpdatedAt: now,
        updatedBy: params.actor,
      };
      state.components[params.componentId] = {
        ...existing,
        status: params.status,
        verification: params.verification,
        lastUpdatedAt: now,
        updatedBy: params.actor,
      };
      state.revision = nextRev;
      state.updatedAt = now;
      state.updatedBy = params.actor;

      atomicWriteJson(PATHS.stateCurrent, state);
      appendAudit({
        requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
        action: 'STATE_COMPONENT_UPDATE',
        actor: params.actor,
        revisionBefore: prevRev,
        revisionAfter: nextRev,
        targetPath: 'config/state/current.json',
        status: 'COMMITTED',
        details: `${params.componentId}: ${params.status} (${params.verification})`,
      });
      return state;
    }
  );
}

export function attemptLegacyWrite(target: 'STATE/master.json' | 'config/lana-master-state.json', actor: string): never {
  ensureInitialized();
  const rev = getState().revision;
  appendAudit({
    requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
    action: 'LEGACY_WRITE_BLOCKED',
    actor,
    revisionBefore: rev,
    revisionAfter: rev,
    targetPath: target,
    status: 'REJECTED',
    details: `Schreibzugriff auf HISTORICAL-Datei "${target}" gemäß DEC-20261204-001 verweigert.`,
  });
  throw new HistoricalWriteError(
    `Schreibverbot (DEC-20261204-001): "${target}" ist als HISTORICAL markiert. Kanonische Quelle ist ausschließlich config/state/current.json.`
  );
}

export function createDecisionRecord(params: {
  actor: string;
  title: string;
  scope: string;
  decision: string;
  rationale: string;
  positiveConsequences: string[];
  negativeConsequences: string[];
  implementationSteps: string[];
}) {
  return withWriterLock(params.actor, `Decision erstellen: ${params.title}`, undefined, ({ state, decisions }) => {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const nextNum = String(decisions.length + 1).padStart(3, '0');
    const now = new Date().toISOString();
    const record: DecisionRecord = {
      id: `DEC-${today}-${nextNum}`,
      title: params.title.trim(),
      scope: params.scope.trim() || 'architecture',
      status: 'ACTIVE',
      decision: params.decision.trim(),
      rationale: params.rationale.trim(),
      positiveConsequences: params.positiveConsequences.filter(Boolean),
      negativeConsequences: params.negativeConsequences.filter(Boolean),
      implementationSteps: params.implementationSteps
        .filter(Boolean)
        .map((label, idx) => ({ id: `step-${idx + 1}`, label, done: false })),
      createdAt: now,
      updatedAt: now,
    };
    const nextDecisions = [record, ...decisions];
    atomicWriteJson(PATHS.decisions, nextDecisions);
    const prevRev = state.revision;
    state.revision = prevRev + 1;
    state.updatedAt = now;
    state.updatedBy = params.actor;
    atomicWriteJson(PATHS.stateCurrent, state);
    appendAudit({
      requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
      action: 'DECISION_CREATED',
      actor: params.actor,
      revisionBefore: prevRev,
      revisionAfter: state.revision,
      targetPath: 'config/decisions/decisions.json',
      status: 'COMMITTED',
      details: `${record.id}: ${record.title} (${record.scope})`,
    });
    return record;
  });
}

export function toggleDecisionStep(params: { actor: string; decisionId: string; stepId: string }) {
  return withWriterLock(params.actor, `Decision-Schritt ${params.decisionId}`, undefined, ({ state, decisions }) => {
    const idx = decisions.findIndex((d) => d.id === params.decisionId);
    if (idx === -1) throw new Error(`Decision ${params.decisionId} nicht gefunden.`);
    const now = new Date().toISOString();
    const targetDecision = { ...decisions[idx] };
    targetDecision.implementationSteps = targetDecision.implementationSteps.map((s) =>
      s.id === params.stepId ? { ...s, done: !s.done } : s
    );
    targetDecision.updatedAt = now;
    const nextDecisions = [...decisions];
    nextDecisions[idx] = targetDecision;
    atomicWriteJson(PATHS.decisions, nextDecisions);
    const prevRev = state.revision;
    state.revision = prevRev + 1;
    state.updatedAt = now;
    state.updatedBy = params.actor;
    atomicWriteJson(PATHS.stateCurrent, state);
    appendAudit({
      requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
      action: 'DECISION_STEP_TOGGLED',
      actor: params.actor,
      revisionBefore: prevRev,
      revisionAfter: state.revision,
      targetPath: 'config/decisions/decisions.json',
      status: 'COMMITTED',
      details: `${params.decisionId} / ${params.stepId} aktualisiert`,
    });
    return targetDecision;
  });
}

export function commitStudioTurn(params: {
  actor: string;
  playerTurn?: StudioTurn;
  agentTurns: StudioTurn[];
  sceneSummary: string;
  atmosphere: string;
  characterUpdates: Array<{
    componentId: string;
    mood: string;
    activeGoal?: string;
    newMemory?: string;
  }>;
  latencyMs: number;
  tokenUsage?: { promptTokens: number; candidateTokens: number; totalTokens: number };
}) {
  return withWriterLock(params.actor, 'Multi-Agent Context Engine Turn', undefined, ({ state, memory }) => {
    const now = new Date().toISOString();
    const prevRev = state.revision;
    const nextRev = prevRev + 1;

    const newTurns: StudioTurn[] = [];
    if (params.playerTurn) newTurns.push(params.playerTurn);
    newTurns.push(...params.agentTurns);

    memory.chatHistory = [...memory.chatHistory.slice(-40), ...newTurns];
    memory.worldContext = {
      ...memory.worldContext,
      sceneSummary: params.sceneSummary || memory.worldContext.sceneSummary,
      atmosphere: params.atmosphere || memory.worldContext.atmosphere,
      turnCount: memory.worldContext.turnCount + 1,
    };
    memory.revision = nextRev;
    memory.updatedAt = now;

    for (const upd of params.characterUpdates) {
      if (memory.components[upd.componentId] && upd.newMemory) {
        const existingMem = memory.components[upd.componentId].memories || [];
        if (!existingMem.includes(upd.newMemory)) {
          memory.components[upd.componentId].memories = [...existingMem.slice(-7), upd.newMemory];
        }
      }
      if (state.components[upd.componentId]) {
        state.components[upd.componentId] = {
          ...state.components[upd.componentId],
          mood: upd.mood || state.components[upd.componentId].mood,
          activeGoal: upd.activeGoal || state.components[upd.componentId].activeGoal,
          lastUpdatedAt: now,
          updatedBy: params.actor,
        };
      }
    }

    state.revision = nextRev;
    state.updatedAt = now;
    state.updatedBy = params.actor;

    atomicWriteJson(PATHS.memoryCurrent, memory);
    atomicWriteJson(PATHS.stateCurrent, state);
    appendAudit({
      requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
      action: 'CONTEXT_ENGINE_TURN',
      actor: params.actor,
      revisionBefore: prevRev,
      revisionAfter: nextRev,
      targetPath: 'config/memory/current.json + config/state/current.json',
      status: 'COMMITTED',
      details: `${params.agentTurns.length} Agenten-Reaktion(en) im Kontext gespeichert (keine Prompts im Audit).`,
      latencyMs: params.latencyMs,
      tokenUsage: params.tokenUsage,
    });
    return { state, memory };
  });
}

export function resetStudioSession(actor: string) {
  return withWriterLock(actor, 'Studio-Kontext zurücksetzen', undefined, ({ state, memory }) => {
    const now = new Date().toISOString();
    const prevRev = state.revision;
    const nextRev = prevRev + 1;

    memory.worldContext = { ...INITIAL_MEMORY.worldContext };
    memory.chatHistory = [...INITIAL_MEMORY.chatHistory];
    for (const charId of ['COMP-CHAR-ELENA', 'COMP-CHAR-MIRA', 'COMP-CHAR-SORA']) {
      if (memory.components[charId] && INITIAL_MEMORY.components[charId]) {
        memory.components[charId].memories = [...(INITIAL_MEMORY.components[charId].memories || [])];
      }
      if (state.components[charId] && INITIAL_STATE.components[charId]) {
        state.components[charId] = {
          ...INITIAL_STATE.components[charId],
          lastUpdatedAt: now,
          updatedBy: actor,
        };
      }
    }
    memory.revision = nextRev;
    memory.updatedAt = now;
    state.revision = nextRev;
    state.updatedAt = now;
    state.updatedBy = actor;

    atomicWriteJson(PATHS.memoryCurrent, memory);
    atomicWriteJson(PATHS.stateCurrent, state);
    appendAudit({
      requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
      action: 'STUDIO_CONTEXT_RESET',
      actor,
      revisionBefore: prevRev,
      revisionAfter: nextRev,
      targetPath: 'config/memory/current.json',
      status: 'COMMITTED',
      details: 'Szenenkontext auf Ausgangszustand zurückgesetzt.',
    });
    return { state, memory };
  });
}

export interface OvhRoutingRequest {
  featureFlagEnabled: boolean;
  endpoint: string;
  modelId: string;
  dataClass: string;
  budgetRemainingEur: number;
  estimatedCostEur: number;
  apiRoute: '/chat/completions' | '/responses';
  storeParam?: boolean;
  secretRef?: string;
}

export function evaluateOvhPolicy(req: OvhRoutingRequest): {
  decision: 'ALLOW' | 'DENY';
  reason: string;
  telemetryRecord: Record<string, unknown>;
} {
  const approvedEndpoint = 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1';
  const approvedDataClasses = ['PUBLIC', 'INTERNAL_NON_PII'];
  const requestId = `ovh-sim-${crypto.randomUUID().slice(0, 8)}`;

  let decision: 'ALLOW' | 'DENY' = 'ALLOW';
  let reason = 'Alle OVHcloud-Policy-Prüfungen erfüllt.';

  if (!req.featureFlagEnabled) {
    decision = 'DENY';
    reason = 'Provider-Feature-Flag ist standardmäßig deaktiviert (keine automatische Aktivierung).';
  } else if (!req.endpoint || req.endpoint !== approvedEndpoint) {
    decision = 'DENY';
    reason = 'Fehlender oder nicht freigegebener OVHcloud-Endpunkt (kein automatischer Fallback).';
  } else if (!req.modelId || !req.modelId.trim()) {
    decision = 'DENY';
    reason = 'Keine unabhängig freigegebene Modell-ID angegeben.';
  } else if (!req.secretRef || req.secretRef.startsWith('sk-') || req.secretRef.length > 48) {
    decision = 'DENY';
    reason = 'Ungültige Geheimnisreferenz (Klartextschlüssel im Code sind verboten).';
  } else if (!approvedDataClasses.includes(req.dataClass)) {
    decision = 'DENY';
    reason = `Datenklasse "${req.dataClass}" nicht für OVHcloud-Routing freigegeben (kein Fallback).`;
  } else if (req.budgetRemainingEur < req.estimatedCostEur || req.budgetRemainingEur <= 0) {
    decision = 'DENY';
    reason = 'Budget erschöpft oder geschätzte Kosten übersteigen verfügbares Budget.';
  } else if (req.apiRoute === '/responses' && req.storeParam !== false) {
    decision = 'DENY';
    reason = 'Bei /responses muss ausdrücklich store=false gesetzt sein.';
  }

  // Telemetry strictly omits prompts, responses, and credentials
  const telemetryRecord = {
    requestId,
    status: decision === 'ALLOW' ? 'SIMULATED_ALLOWED' : 'POLICY_REJECTED',
    latencyMs: 0,
    tokenUsage: { estimated: 0 },
    budgetRemainingEur: req.budgetRemainingEur,
    store: req.apiRoute === '/responses' ? Boolean(req.storeParam) : undefined,
  };

  return { decision, reason, telemetryRecord };
}

export function runSevenSyntheticOvhCases(): OvhPolicyCaseResult[] {
  const cases: Array<{ id: string; name: string; expected: 'ALLOW' | 'DENY'; req: OvhRoutingRequest }> = [
    {
      id: 'CASE-01',
      name: 'Standardmäßig deaktiviertes Feature-Flag blockiert Routing',
      expected: 'DENY',
      req: {
        featureFlagEnabled: false,
        endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
        modelId: 'approved-ovh-model',
        dataClass: 'PUBLIC',
        budgetRemainingEur: 10,
        estimatedCostEur: 0.05,
        apiRoute: '/chat/completions',
        secretRef: 'vault://ovh/kepler-key-ref',
      },
    },
    {
      id: 'CASE-02',
      name: 'Fehlende freigegebene Modell-ID wird abgewiesen',
      expected: 'DENY',
      req: {
        featureFlagEnabled: true,
        endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
        modelId: '',
        dataClass: 'PUBLIC',
        budgetRemainingEur: 10,
        estimatedCostEur: 0.05,
        apiRoute: '/chat/completions',
        secretRef: 'vault://ovh/kepler-key-ref',
      },
    },
    {
      id: 'CASE-03',
      name: 'Nicht freigegebener Endpunkt ohne Fallback abgewiesen',
      expected: 'DENY',
      req: {
        featureFlagEnabled: true,
        endpoint: 'https://unverified.example.com/v1',
        modelId: 'approved-ovh-model',
        dataClass: 'PUBLIC',
        budgetRemainingEur: 10,
        estimatedCostEur: 0.05,
        apiRoute: '/chat/completions',
        secretRef: 'vault://ovh/kepler-key-ref',
      },
    },
    {
      id: 'CASE-04',
      name: 'Unzulässige Datenklasse (PII_CONFIDENTIAL) blockiert',
      expected: 'DENY',
      req: {
        featureFlagEnabled: true,
        endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
        modelId: 'approved-ovh-model',
        dataClass: 'PII_CONFIDENTIAL',
        budgetRemainingEur: 10,
        estimatedCostEur: 0.05,
        apiRoute: '/chat/completions',
        secretRef: 'vault://ovh/kepler-key-ref',
      },
    },
    {
      id: 'CASE-05',
      name: 'Budgetüberschreitung lehnt Inferenzanfrage ab',
      expected: 'DENY',
      req: {
        featureFlagEnabled: true,
        endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
        modelId: 'approved-ovh-model',
        dataClass: 'INTERNAL_NON_PII',
        budgetRemainingEur: 0.01,
        estimatedCostEur: 0.25,
        apiRoute: '/chat/completions',
        secretRef: 'vault://ovh/kepler-key-ref',
      },
    },
    {
      id: 'CASE-06',
      name: '/responses ohne store=false wird abgelehnt',
      expected: 'DENY',
      req: {
        featureFlagEnabled: true,
        endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
        modelId: 'approved-ovh-model',
        dataClass: 'PUBLIC',
        budgetRemainingEur: 10,
        estimatedCostEur: 0.05,
        apiRoute: '/responses',
        storeParam: true,
        secretRef: 'vault://ovh/kepler-key-ref',
      },
    },
    {
      id: 'CASE-07',
      name: 'Freigegebene Policy mit store=false & Referenz-Secret erlaubt',
      expected: 'ALLOW',
      req: {
        featureFlagEnabled: true,
        endpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
        modelId: 'approved-ovh-model',
        dataClass: 'INTERNAL_NON_PII',
        budgetRemainingEur: 10,
        estimatedCostEur: 0.05,
        apiRoute: '/responses',
        storeParam: false,
        secretRef: 'vault://ovh/kepler-key-ref',
      },
    },
  ];

  return cases.map((c) => {
    const res = evaluateOvhPolicy(c.req);
    const telemetryStr = JSON.stringify(res.telemetryRecord);
    const telemetryRedacted =
      !telemetryStr.includes('prompt') &&
      !telemetryStr.includes('secretRef') &&
      !telemetryStr.includes('vault://');
    return {
      id: c.id,
      name: c.name,
      expectedDecision: c.expected,
      actualDecision: res.decision,
      passed: res.decision === c.expected && telemetryRedacted,
      reason: res.reason,
      telemetryRedacted,
    };
  });
}

export function getSnapshot() {
  ensureInitialized();
  const state = getState();
  const memory = getMemory();
  const decisions = getDecisions();
  const activeLock = getActiveLock();
  const auditLog = getAuditLog();

  const legacyFiles: LegacyFileInfo[] = [
    {
      path: 'STATE/master.json',
      status: 'HISTORICAL',
      canonicalSource: 'config/state/current.json',
      readOnly: true,
      lastCheckedAt: new Date().toISOString(),
    },
    {
      path: 'config/lana-master-state.json',
      status: 'HISTORICAL',
      canonicalSource: 'config/state/current.json',
      readOnly: true,
      lastCheckedAt: new Date().toISOString(),
    },
  ];

  return {
    state,
    memory,
    decisions,
    activeLock,
    auditLog: [...auditLog].reverse(),
    legacyFiles,
    roadmap: ROADMAP_PHASES,
    ovhStatus: {
      changesApplied: false,
      remoteChangesApplied: false,
      liveRouterTest: state.ovhProvider.liveRouterTest,
      endpoint: state.ovhProvider.endpoint,
      blockers: [
        {
          priority: 'P0' as const,
          description: 'GitHub-Zugriff wegen gesperrtem Konto nicht möglich (HTTP 403).',
          status: 'OPEN' as const,
        },
        {
          priority: 'P0' as const,
          description: 'Tatsächlicher Router und Produktiv-Provider-Register extern noch nicht live verifiziert.',
          status: 'OPEN' as const,
        },
        {
          priority: 'P0' as const,
          description: 'Projekt-, Token- und Abrechnungsidentität nicht live verifiziert.',
          status: 'OPEN' as const,
        },
        {
          priority: 'P1' as const,
          description: 'Modell, Budgetdurchsetzung, Datenklassifizierung und Tests nur offline simuliert.',
          status: 'MITIGATED_OFFLINE' as const,
        },
      ],
    },
    endpoints: [
      { label: 'Lana MCP Gateway', url: 'https://gateway.lana-ki.de/mcp', category: 'Gateway' },
      { label: 'Webhook (DE)', url: 'https://webhook.lana-ki.de', category: 'Webhook' },
      { label: 'Webhook (EU)', url: 'https://webhook.lana-ki.eu', category: 'Webhook' },
      { label: 'Lana Startseite', url: 'https://sites.google.com/lana-ki.app/lana/startseite', category: 'Dokumentation' },
      { label: 'Cloudflare MCP', url: 'https://mcp.cloudflare.com/mcp', category: 'MCP' },
      { label: 'OVHcloud Kepler (Read-Only)', url: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1', category: 'Provider' },
    ],
  };
}
