import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';
import type { LanaSnapshot } from './types/lana';
import { lanaApi } from './lib/api';
import { OverviewView } from './components/OverviewView';
import { DecisionsView } from './components/DecisionsView';
import { StateLockView } from './components/StateLockView';
import { AgentStudioView } from './components/AgentStudioView';
import { OvhPolicyView } from './components/OvhPolicyView';

type TabKey = 'overview' | 'decisions' | 'state' | 'studio' | 'ovh';

const NAV_ITEMS: Array<{ key: TabKey; label: string }> = [
  { key: 'overview', label: 'Übersicht' },
  { key: 'decisions', label: 'Decisions' },
  { key: 'state', label: 'State & Lock' },
  { key: 'studio', label: 'Agent-Studio' },
  { key: 'ovh', label: 'OVH-Prüfung' },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [snapshot, setSnapshot] = useState<LanaSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeActor, setActiveActor] = useState<string>('Lana-Orchestrator');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadSnapshot = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await lanaApi.getSnapshot();
      setSnapshot(data);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err.message || 'Zustand konnte nicht geladen werden.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSnapshot(false);
  }, [loadSnapshot]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lana KI
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Hauptnavigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-slate-900 border-blue-600'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadSnapshot(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Aktualisieren</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-slate-200 px-4 py-2 flex items-center gap-4 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-blue-600 font-semibold' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {errorMsg && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              aria-label="Fehlermeldung schließen"
              className="text-red-700 hover:text-red-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading && !snapshot ? (
          <div className="space-y-6">
            <div className="h-52 bg-white border border-slate-200 rounded-xl animate-pulse" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
        ) : snapshot ? (
          <>
            {activeTab === 'overview' && (
              <OverviewView snapshot={snapshot} onNavigate={setActiveTab} />
            )}
            {activeTab === 'decisions' && (
              <DecisionsView
                snapshot={snapshot}
                activeActor={activeActor}
                onSnapshotUpdate={(next) => {
                  setSnapshot(next);
                  setErrorMsg(null);
                }}
                onError={setErrorMsg}
              />
            )}
            {activeTab === 'state' && (
              <StateLockView
                snapshot={snapshot}
                activeActor={activeActor}
                onActorChange={setActiveActor}
                onSnapshotUpdate={(next) => {
                  setSnapshot(next);
                  setErrorMsg(null);
                }}
                onError={setErrorMsg}
              />
            )}
            {activeTab === 'studio' && (
              <AgentStudioView
                snapshot={snapshot}
                activeActor={activeActor}
                onSnapshotUpdate={(next) => {
                  setSnapshot(next);
                  setErrorMsg(null);
                }}
                onError={setErrorMsg}
              />
            )}
            {activeTab === 'ovh' && (
              <OvhPolicyView snapshot={snapshot} onError={setErrorMsg} />
            )}
          </>
        ) : null}
      </main>
    </div>
  );
};
