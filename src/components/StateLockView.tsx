import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert, Unlock } from 'lucide-react';
import type { ComponentScope, LanaSnapshot, OperationalStatus, VerificationStatus } from '../types/lana';
import { lanaApi } from '../lib/api';

interface StateLockViewProps {
  snapshot: LanaSnapshot;
  activeActor: string;
  onActorChange: (actor: string) => void;
  onSnapshotUpdate: (next: LanaSnapshot) => void;
  onError: (msg: string) => void;
}

const WRITER_AGENTS = ['Copilot', 'Claude', 'Gemini', 'ChatGPT', 'Codex', 'Lana-Orchestrator'];

export const StateLockView: React.FC<StateLockViewProps> = ({
  snapshot,
  activeActor,
  onActorChange,
  onSnapshotUpdate,
  onError,
}) => {
  const [scopeFilter, setScopeFilter] = useState<'all' | ComponentScope>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [legacyResult, setLegacyResult] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [jsonView, setJsonView] = useState<'state' | 'memory' | 'lock'>('state');

  const mergedComponents = Object.values(snapshot.memory.components)
    .map((mem) => ({
      mem,
      st: snapshot.state.components[mem.id],
    }))
    .filter(({ mem }) => {
      if (scopeFilter !== 'all' && mem.scope !== scopeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          mem.id.toLowerCase().includes(q) ||
          mem.name.toLowerCase().includes(q) ||
          mem.provider.toLowerCase().includes(q)
        );
      }
      return true;
    });

  const handleAcquireLock = async () => {
    try {
      const res = await lanaApi.acquireLock(
        activeActor,
        `Manuelle Schreibsperre durch ${activeActor}`,
        snapshot.state.revision
      );
      onSnapshotUpdate(res.snapshot);
    } catch (err: any) {
      onError(err.message);
    }
  };

  const handleReleaseLock = async () => {
    try {
      const res = await lanaApi.releaseLock(activeActor, snapshot.activeLock?.lockId);
      onSnapshotUpdate(res.snapshot);
    } catch (err: any) {
      onError(err.message);
    }
  };

  const handleStatusChange = async (
    componentId: string,
    status: OperationalStatus,
    verification: VerificationStatus
  ) => {
    setBusyId(componentId);
    try {
      const res = await lanaApi.updateComponentState({
        actor: activeActor,
        componentId,
        status,
        verification,
      });
      onSnapshotUpdate(res.snapshot);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleLegacyGuardTest = async (target: 'STATE/master.json' | 'config/lana-master-state.json') => {
    setLegacyResult(null);
    const res = await lanaApi.testLegacyWrite(target, activeActor);
    setLegacyResult(`HTTP ${res.status} — ${res.error}`);
    if (res.snapshot) {
      onSnapshotUpdate(res.snapshot);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 [text-wrap:balance]">
          Kanonischer State, Hybride Registry &amp; Writer-Lock
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Umsetzung von DEC-20261204-001 (kanonischer State), DEC-20261204-002 (Single-Writer-Lock) und
          DEC-20261204-003 (Trennung von Memory und State).
        </p>
      </div>

      {/* Multi-Writer Lock Control & Legacy Guard */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Zentrales Locking (<code className="font-mono text-sm">audit/active-writer.lock</code>)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Viele Leser erlaubt · Genau ein aktiver Schreiber · Aktuelle Revision:{' '}
                <span className="font-mono font-medium text-slate-800 tabular-nums">rev_{snapshot.state.revision}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!snapshot.activeLock ? (
                <button
                  type="button"
                  onClick={handleAcquireLock}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock als {activeActor} anfordern</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleReleaseLock}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Lock freigeben ({snapshot.activeLock.holder})</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-700">Aktive Schreiber-Identität wählen (Konflikt-Simulation):</div>
            <div className="flex flex-wrap gap-1.5">
              {WRITER_AGENTS.map((agent) => (
                <button
                  key={agent}
                  type="button"
                  onClick={() => onActorChange(agent)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeActor === agent
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {agent}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
            {snapshot.activeLock ? (
              <>
                <span>
                  Gesperrt durch <strong className="text-slate-900">{snapshot.activeLock.holder}</strong> (
                  <code className="font-mono">{snapshot.activeLock.lockId}</code>) — anderer Schreiber wird mit HTTP 409 abgewiesen.
                </span>
                <span className="font-mono tabular-nums text-slate-500">
                  Ablauf: {new Date(snapshot.activeLock.expiresAt).toLocaleTimeString('de-DE')}
                </span>
              </>
            ) : (
              <span>Aktuell liegt keine manuelle Sperre vor. Schreiboperationen sperren atomar und geben danach sofort frei.</span>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-base font-semibold text-slate-900">HISTORICAL-Schreibschutz (DEC-20261204-001)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Altdateien dürfen niemals Ziel von Schreiboperationen sein.
            </p>
          </div>
          <div className="space-y-2.5">
            {snapshot.legacyFiles.map((file) => (
              <div key={file.path} className="flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-mono font-medium text-slate-800">{file.path}</div>
                  <div className="text-slate-500">Status: {file.status} · Nur Lesen</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleLegacyGuardTest(
                      file.path as 'STATE/master.json' | 'config/lana-master-state.json'
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Schreibversuch testen
                </button>
              </div>
            ))}
          </div>
          {legacyResult && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{legacyResult}</span>
            </div>
          )}
        </div>
      </section>

      {/* Hybrid Registry Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Hybride Komponenten-Registry (Memory + State)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Stammdaten aus <code className="font-mono">config/memory/current.json</code> · Betriebszustand aus{' '}
              <code className="font-mono">config/state/current.json</code>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['all', 'agent', 'skill', 'connector'] as const).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setScopeFilter(sc)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    scopeFilter === sc
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sc === 'all' ? 'Alle' : sc === 'agent' ? 'Agenten' : sc === 'skill' ? 'Skills' : 'Connectoren'}
                </button>
              ))}
            </div>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Komponente suchen..."
              className="px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-52"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">ID (Memory)</th>
                <th className="py-3 px-4">Name &amp; Beschreibung</th>
                <th className="py-3 px-4">Typ · Provider</th>
                <th className="py-3 px-4">Status (State)</th>
                <th className="py-3 px-4">Verifikation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {mergedComponents.map(({ mem, st }) => {
                const status = st?.status || 'OFFLINE';
                const verification = st?.verification || 'UNVERIFIED';
                return (
                  <tr key={mem.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-mono text-xs text-slate-800 whitespace-nowrap align-top">
                      {mem.id}
                    </td>
                    <td className="py-3 px-4 align-top max-w-md">
                      <div className="font-medium text-slate-900">{mem.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{mem.description}</div>
                    </td>
                    <td className="py-3 px-4 align-top text-xs text-slate-600 whitespace-nowrap">
                      <div className="font-medium text-slate-800">{mem.scope} · v{mem.version}</div>
                      <div>{mem.provider}</div>
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <select
                        disabled={busyId === mem.id}
                        value={status}
                        onChange={(e) =>
                          handleStatusChange(mem.id, e.target.value as OperationalStatus, verification)
                        }
                        aria-label={`Status für ${mem.name}`}
                        className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md border bg-white cursor-pointer ${
                          status === 'OPERATIONAL'
                            ? 'border-emerald-300 text-emerald-800'
                            : status === 'TESTED'
                            ? 'border-blue-300 text-blue-800'
                            : status === 'BLOCKED'
                            ? 'border-red-300 text-red-800'
                            : 'border-slate-300 text-slate-700'
                        }`}
                      >
                        <option value="OPERATIONAL">OPERATIONAL</option>
                        <option value="TESTED">TESTED</option>
                        <option value="OFFLINE">OFFLINE</option>
                        <option value="BLOCKED">BLOCKED</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <select
                        disabled={busyId === mem.id}
                        value={verification}
                        onChange={(e) =>
                          handleStatusChange(mem.id, status, e.target.value as VerificationStatus)
                        }
                        aria-label={`Verifikation für ${mem.name}`}
                        className="px-2.5 py-1 text-xs font-mono text-slate-700 border border-slate-300 rounded-md bg-white cursor-pointer"
                      >
                        <option value="LIVE_VERIFIED">LIVE_VERIFIED</option>
                        <option value="OFFLINE_VERIFIED">OFFLINE_VERIFIED</option>
                        <option value="UNVERIFIED">UNVERIFIED</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Log & Canonical JSON Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Audit-Protokoll</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Nachvollziehbare Schreib- und Sperrereignisse aus <code className="font-mono">audit/audit-log.json</code>
            </p>
          </div>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <tr>
                  <th className="py-2.5 px-4">Seq</th>
                  <th className="py-2.5 px-4">Akteur</th>
                  <th className="py-2.5 px-4">Aktion</th>
                  <th className="py-2.5 px-4">Rev</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {snapshot.auditLog.slice(0, 25).map((entry) => (
                  <tr key={entry.seq} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">#{entry.seq}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-800 whitespace-nowrap">{entry.actor}</td>
                    <td className="py-2.5 px-4">
                      <div className="font-mono text-slate-900">{entry.action}</div>
                      <div className="text-slate-500 mt-0.5">{entry.details}</div>
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums whitespace-nowrap text-slate-600">
                      {entry.revisionBefore} → {entry.revisionAfter}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-mono font-medium ${
                          entry.status === 'REJECTED'
                            ? 'text-red-700'
                            : entry.status === 'LOCKED'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {entry.status === 'REJECTED' ? (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900">Datei-Inspektor</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['state', 'memory', 'lock'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setJsonView(tab)}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                    jsonView === tab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {tab === 'state' ? 'state/current' : tab === 'memory' ? 'memory/current' : 'active.lock'}
                </button>
              ))}
            </div>
          </div>
          <pre className="p-4 bg-slate-900 text-slate-100 font-mono text-xs overflow-auto max-h-96 flex-1 leading-relaxed">
            {JSON.stringify(
              jsonView === 'state'
                ? snapshot.state
                : jsonView === 'memory'
                ? snapshot.memory
                : snapshot.activeLock || { status: 'UNLOCKED', path: 'audit/active-writer.lock' },
              null,
              2
            )}
          </pre>
        </div>
      </section>
    </div>
  );
};
