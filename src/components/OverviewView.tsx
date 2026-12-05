import React from 'react';
import { ArrowUpRight, CheckCircle2, Clock, Lock, ShieldCheck } from 'lucide-react';
import type { LanaSnapshot } from '../types/lana';

interface OverviewViewProps {
  snapshot: LanaSnapshot;
  onNavigate: (tab: 'overview' | 'decisions' | 'state' | 'studio' | 'ovh') => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ snapshot, onNavigate }) => {
  const componentList = Object.values(snapshot.memory.components);
  const operationalCount = Object.values(snapshot.state.components).filter(
    (c) => c.status === 'OPERATIONAL'
  ).length;
  const activeDecisions = snapshot.decisions.filter((d) => d.status === 'ACTIVE').length;

  return (
    <div className="space-y-10">
      {/* Hero & Focal Anchor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-3">
              Kanonische Systemarchitektur · Stand {new Date(snapshot.state.updatedAt).toLocaleString('de-DE')}
            </p>
            <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 [text-wrap:balance] mb-4">
              Lana KI Betriebszustand, Decision Engine und Multi-Agent-Kontextstudio
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Konsolidierte operative Steuerungszentrale auf Basis der aktiven Architekturentscheidungen:
              ein kanonischer Master-State in <code className="font-mono text-sm text-slate-800">config/state/current.json</code>,
              Multi-Writer-Koordination über <code className="font-mono text-sm text-slate-800">audit/active-writer.lock</code> und
              ein hybrides Registry-Modell für Agenten, Skills und Connectoren.
            </p>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Agent-Studio öffnen
            </button>
            <button
              type="button"
              onClick={() => onNavigate('state')}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              State &amp; Lock prüfen
            </button>
            <button
              type="button"
              onClick={() => onNavigate('decisions')}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Decision Records ansehen
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 mb-1">Geschlossene Konflikte</h2>
            <p className="text-xs text-slate-500 mb-5">Durch DEC-20261204-001 bis -003 aufgelöst</p>
            <dl className="divide-y divide-slate-200">
              {Object.entries(snapshot.state.conflicts).map(([code, resolution]) => (
                <div key={code} className="py-3 flex items-center justify-between gap-4">
                  <dt className="font-mono text-xs font-medium text-slate-900">{code}</dt>
                  <dd className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{resolution}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="pt-4 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
            <span>OVHcloud Rollout</span>
            <span className="font-mono font-medium text-slate-700">
              {snapshot.ovhStatus.changesApplied ? 'ACTIVE' : 'READ_ONLY_HANDOFF'}
            </span>
          </div>
        </div>
      </section>

      {/* 4-Column Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-6">
          <div className="text-xs font-medium text-slate-500 mb-1">Aktive Decisions</div>
          <div className="text-2xl font-semibold text-slate-900 tabular-nums">{activeDecisions}</div>
          <div className="text-xs text-slate-500 mt-1">Scope: architecture</div>
        </div>
        <div className="p-6">
          <div className="text-xs font-medium text-slate-500 mb-1">Hybride Komponenten</div>
          <div className="text-2xl font-semibold text-slate-900 tabular-nums">
            {operationalCount} / {componentList.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Im Status OPERATIONAL</div>
        </div>
        <div className="p-6">
          <div className="text-xs font-medium text-slate-500 mb-1">Kanonische Revision</div>
          <div className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            rev_{snapshot.state.revision}
          </div>
          <div className="text-xs text-slate-500 mt-1 truncate">Zuletzt: {snapshot.state.updatedBy}</div>
        </div>
        <div className="p-6">
          <div className="text-xs font-medium text-slate-500 mb-1">Writer-Lock</div>
          <div className="text-2xl font-semibold text-slate-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-slate-600 shrink-0" />
            <span className="truncate">{snapshot.activeLock ? snapshot.activeLock.holder : 'Frei'}</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {snapshot.activeLock ? 'Aktiver Schreiber registriert' : 'Bereit für atomare Writes'}
          </div>
        </div>
      </section>

      {/* Core Decisions Summary */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 [text-wrap:balance]">
              01. Kanonische Architekturentscheidungen
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Verbindliche Regeln für State-Wahrheit, Writer-Locking und Komponenten-Trennung.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('decisions')}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Alle verwalten
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {snapshot.decisions.slice(0, 3).map((dec) => {
            const doneCount = dec.implementationSteps.filter((s) => s.done).length;
            return (
              <button
                key={dec.id}
                type="button"
                onClick={() => onNavigate('decisions')}
                className="text-left bg-white border border-slate-200 rounded-xl p-6 hover:border-slate-300 transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs text-slate-500 font-mono mb-2">
                    {dec.id} · {dec.scope} · {dec.status}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-2">{dec.title}</h3>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">{dec.decision}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>Umsetzung</span>
                  <span className="font-medium text-slate-800">
                    {doneCount} / {dec.implementationSteps.length} Schritte
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Roadmap & Ecosystem Endpoints */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">02. KI-Girlfriend-Spiel — Projekt-Roadmap</h2>
            <p className="text-sm text-slate-600 mt-1">
              Vollständig kontextgesteuerte Inhalte ohne vorgefertigte Dialoge oder Szenen.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Phase</th>
                  <th className="py-3 px-4">Ziel</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {snapshot.roadmap.map((row) => (
                  <tr key={row.phase} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums align-top">
                      Phase {row.phase}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <div className="font-medium text-slate-900">{row.goal}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{row.notes}</div>
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          row.status === 'Verifiziert'
                            ? 'text-emerald-700'
                            : row.status === 'In Umsetzung'
                            ? 'text-blue-700'
                            : 'text-slate-600'
                        }`}
                      >
                        {row.status === 'Verifiziert' ? (
                          <ShieldCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">03. Infrastruktur &amp; Endpunkte</h2>
            <p className="text-sm text-slate-600 mt-1">
              Dokumentierte Gateways, Webhooks und Referenzziele aus der Übergabe.
            </p>
          </div>
          <div className="divide-y divide-slate-200 flex-1">
            {snapshot.endpoints.map((ep) => (
              <div key={ep.label} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900">{ep.label}</div>
                  <div className="text-xs font-mono text-slate-500 truncate">{ep.url}</div>
                </div>
                <a
                  href={ep.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 shrink-0"
                >
                  <span>{ep.category}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
