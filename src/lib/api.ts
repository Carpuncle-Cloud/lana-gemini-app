import type { LanaSnapshot, OperationalStatus, OvhPolicyCaseResult, VerificationStatus } from '../types/lana';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Anfrage fehlgeschlagen (${res.status})`);
  }
  return data as T;
}

export const lanaApi = {
  getSnapshot: () => requestJson<LanaSnapshot>('/api/lana/snapshot'),

  acquireLock: (actor: string, operation: string, expectedRevision?: number) =>
    requestJson<{ lock: any; snapshot: LanaSnapshot }>('/api/lana/lock/acquire', {
      method: 'POST',
      body: JSON.stringify({ actor, operation, expectedRevision }),
    }),

  releaseLock: (actor: string, lockId?: string) =>
    requestJson<{ released: boolean; snapshot: LanaSnapshot }>('/api/lana/lock/release', {
      method: 'POST',
      body: JSON.stringify({ actor, lockId }),
    }),

  updateComponentState: (params: {
    actor: string;
    componentId: string;
    status: OperationalStatus;
    verification: VerificationStatus;
    expectedRevision?: number;
  }) =>
    requestJson<{ snapshot: LanaSnapshot }>('/api/lana/state/component', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  testLegacyWrite: (target: 'STATE/master.json' | 'config/lana-master-state.json', actor: string) =>
    fetch('/api/lana/legacy-write-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target, actor }),
    }).then(async (res) => {
      const data = await res.json();
      return { status: res.status, ...data } as {
        status: number;
        blocked: boolean;
        error: string;
        snapshot: LanaSnapshot;
      };
    }),

  createDecision: (payload: {
    actor: string;
    title: string;
    scope: string;
    decision: string;
    rationale: string;
    positiveConsequences: string[];
    negativeConsequences: string[];
    implementationSteps: string[];
  }) =>
    requestJson<{ record: any; snapshot: LanaSnapshot }>('/api/lana/decisions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleDecisionStep: (decisionId: string, stepId: string, actor: string) =>
    requestJson<{ record: any; snapshot: LanaSnapshot }>(`/api/lana/decisions/${encodeURIComponent(decisionId)}/step`, {
      method: 'PATCH',
      body: JSON.stringify({ stepId, actor }),
    }),

  runStudioTurn: (payload: {
    mode: 'player' | 'autonomous';
    targetCharacterId?: string;
    playerMessage?: string;
    actor: string;
  }) =>
    requestJson<{ snapshot: LanaSnapshot; latencyMs: number }>('/api/lana/studio/turn', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  resetStudio: (actor: string) =>
    requestJson<{ snapshot: LanaSnapshot }>('/api/lana/studio/reset', {
      method: 'POST',
      body: JSON.stringify({ actor }),
    }),

  getOvhCases: () => requestJson<{ cases: OvhPolicyCaseResult[] }>('/api/lana/ovh/policy-cases'),

  evaluateOvhPolicy: (payload: {
    featureFlagEnabled: boolean;
    endpoint: string;
    modelId: string;
    dataClass: string;
    budgetRemainingEur: number;
    estimatedCostEur: number;
    apiRoute: '/chat/completions' | '/responses';
    storeParam?: boolean;
    secretRef: string;
  }) =>
    requestJson<{ decision: 'ALLOW' | 'DENY'; reason: string; telemetryRecord: Record<string, unknown> }>(
      '/api/lana/ovh/policy-evaluate',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
};
