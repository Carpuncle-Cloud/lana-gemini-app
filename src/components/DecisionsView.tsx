import React, { useState } from 'react';
import { CheckSquare, Plus, Square } from 'lucide-react';
import type { DecisionRecord, LanaSnapshot } from '../types/lana';
import { lanaApi } from '../lib/api';

interface DecisionsViewProps {
  snapshot: LanaSnapshot;
  activeActor: string;
  onSnapshotUpdate: (next: LanaSnapshot) => void;
  onError: (msg: string) => void;
}

export const DecisionsView: React.FC<DecisionsViewProps> = ({
  snapshot,
  activeActor,
  onSnapshotUpdate,
  onError,
}) => {
  const [selectedId, setSelectedId] = useState<string>(snapshot.decisions[0]?.id || '');
  const [showCreate, setShowCreate] = useState(false);
  const [busyStep, setBusyStep] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [scope, setScope] = useState('architecture');
  const [decision, setDecision] = useState('');
  const [rationale, setRationale] = useState('');
  const [positives, setPositives] = useState('');
  const [negatives, setNegatives] = useState('');
  const [stepsText, setStepsText] = useState('');

  const selectedDecision: DecisionRecord | undefined =
    snapshot.decisions.find((d) => d.id === selectedId) || snapshot.decisions[0];

  const handleToggleStep = async (decisionId: string, stepId: string) => {
    setBusyStep(`${decisionId}:${stepId}`);
    try {
      const res = await lanaApi.toggleDecisionStep(decisionId, stepId, activeActor);
      onSnapshotUpdate(res.snapshot);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setBusyStep(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await lanaApi.createDecision({
        actor: activeActor,
        title,
        scope,
        decision,
        rationale,
        positiveConsequences: positives.split('\n').map((s) => s.trim()).filter(Boolean),
        negativeConsequences: negatives.split('\n').map((s) => s.trim()).filter(Boolean),
        implementationSteps: stepsText.split('\n').map((s) => s.trim()).filter(Boolean),
      });
      onSnapshotUpdate(res.snapshot);
      setSelectedId(res.record.id);
      setShowCreate(false);
      setTitle('');
      setDecision('');
      setRationale('');
      setPositives('');
      setNegatives('');
      setStepsText('');
    } catch (err: any) {
      onError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 [text-wrap:balance]">
            Decision Engine
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Verbindliche Architekturentscheidungen. Jede Änderung läuft über{' '}
            <code className="font-mono text-xs text-slate-800">audit/active-writer.lock</code> als{' '}
            <span className="font-medium text-slate-800">{activeActor}</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showCreate ? 'Formular schließen' : 'Decision erfassen'}</span>
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h2 className="text-base font-semibold text-slate-900">Neue Architekturentscheidung speichern</h2>
            <span className="text-xs font-mono text-slate-500">Status: ACTIVE</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Titel</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="z. B. Verbindliches Schema für Agenten-Telemetrie"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Scope</label>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="architecture">architecture</option>
                <option value="security">security</option>
                <option value="context-engine">context-engine</option>
                <option value="provider">provider</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Entscheidung</label>
            <textarea
              required
              rows={3}
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              placeholder="Klare Festlegung, was verbindlich gilt und was ausgeschlossen ist..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Begründung</label>
            <textarea
              rows={2}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="Warum diese Entscheidung den bestehenden Konflikt löst..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Positive Folgen (eine pro Zeile)
              </label>
              <textarea
                rows={3}
                value={positives}
                onChange={(e) => setPositives(e.target.value)}
                placeholder="Eindeutige Schnittstelle"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Negative Folgen (eine pro Zeile)
              </label>
              <textarea
                rows={3}
                value={negatives}
                onChange={(e) => setNegatives(e.target.value)}
                placeholder="Migrationsaufwand"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Umsetzungsschritte (einer pro Zeile)
              </label>
              <textarea
                rows={3}
                value={stepsText}
                onChange={(e) => setStepsText(e.target.value)}
                placeholder="Schema definieren&#10;Readback verifizieren"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Speichere unter Lock...' : 'Atomar speichern'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {snapshot.decisions.map((dec) => {
            const isSelected = dec.id === selectedDecision?.id;
            const doneCount = dec.implementationSteps.filter((s) => s.done).length;
            return (
              <button
                key={dec.id}
                type="button"
                onClick={() => setSelectedId(dec.id)}
                className={`w-full text-left p-4 transition-colors cursor-pointer ${
                  isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 mb-1">
                  <span>{dec.id}</span>
                  <span className="text-emerald-700 font-medium">{dec.status}</span>
                </div>
                <div className="text-sm font-semibold text-slate-900">{dec.title}</div>
                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                  {dec.scope} · {doneCount}/{dec.implementationSteps.length} erledigt
                </div>
              </button>
            );
          })}
        </div>

        {selectedDecision && (
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-8 space-y-6">
            <div className="border-b border-slate-200 pb-5">
              <div className="text-xs font-mono text-slate-500 mb-2">
                {selectedDecision.id} · Scope: {selectedDecision.scope} · Status: {selectedDecision.status}
              </div>
              <h2 className="text-2xl font-semibold text-slate-900 [text-wrap:balance]">
                {selectedDecision.title}
              </h2>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Entscheidung</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{selectedDecision.decision}</p>
            </div>

            {selectedDecision.rationale && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">Begründung</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{selectedDecision.rationale}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">Positive Folgen</h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {selectedDecision.positiveConsequences.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">Negative Folgen / Aufwand</h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {selectedDecision.negativeConsequences.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {selectedDecision.example && (
              <div className="bg-slate-900 text-slate-100 rounded-lg p-4 font-mono text-xs overflow-x-auto">
                {selectedDecision.example}
              </div>
            )}

            <div className="pt-4 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Umsetzungs-Checkliste (atomare Aktualisierung via Lock)
              </h3>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {selectedDecision.implementationSteps.map((step) => {
                  const isBusy = busyStep === `${selectedDecision.id}:${step.id}`;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleStep(selectedDecision.id, step.id)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <span className="flex items-center gap-3 text-sm text-slate-800">
                        {step.done ? (
                          <CheckSquare className="w-4 h-4 text-blue-600 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className={step.done ? 'line-through text-slate-500' : 'text-slate-900'}>
                          {step.label}
                        </span>
                      </span>
                      <span className="text-xs font-mono text-slate-500 shrink-0">
                        {isBusy ? 'Speichere...' : step.done ? 'Erledigt' : 'Offen'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
