import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Play, ShieldAlert, XCircle } from 'lucide-react';
import OpenAI from 'openai';
import type { LanaSnapshot, OvhPolicyCaseResult } from '../types/lana';
import { lanaApi } from '../lib/api';

interface OvhPolicyViewProps {
  snapshot: LanaSnapshot;
  onError: (msg: string) => void;
}

const POWERSHELL_CMD = `pwsh -NoProfile -File ./Invoke-LanaOvhReadOnlyAudit.ps1 -RepositoryPath 'C:\\PATH\\TO\\CODE-REPO'`;

export const OvhPolicyView: React.FC<OvhPolicyViewProps> = ({ snapshot, onError }) => {
  const [cases, setCases] = useState<OvhPolicyCaseResult[]>([]);
  const [loadingCases, setLoadingCases] = useState(true);
  const [copied, setCopied] = useState(false);

  // Custom Policy Simulator State
  const [featureFlagEnabled, setFeatureFlagEnabled] = useState(false);
  const [endpoint, setEndpoint] = useState('https://oai.endpoints.kepler.ai.cloud.ovh.net/v1');
  const [modelId, setModelId] = useState('approved-ovh-model');
  const [dataClass, setDataClass] = useState('PUBLIC');
  const [budgetRemainingEur, setBudgetRemainingEur] = useState('12.50');
  const [estimatedCostEur, setEstimatedCostEur] = useState('0.05');
  const [apiRoute, setApiRoute] = useState<'/chat/completions' | '/responses'>('/responses');
  const [storeParam, setStoreParam] = useState(false);
  const [secretRef, setSecretRef] = useState('vault://ovh/kepler-key-ref');
  const [simResult, setSimResult] = useState<{
    decision: 'ALLOW' | 'DENY';
    reason: string;
    telemetryRecord: Record<string, unknown>;
  } | null>(null);

  // Live OpenAI SDK Gateway Test (against local /api/openai/ proxy)
  const [sdkPrompt, setSdkPrompt] = useState('Fasse in zwei Sätzen zusammen, warum DEC-20261204-001 Konflikt C-REV schließt.');
  const [sdkOutput, setSdkOutput] = useState<string | null>(null);
  const [sdkLoading, setSdkLoading] = useState(false);

  const loadCases = async () => {
    setLoadingCases(true);
    try {
      const res = await lanaApi.getOvhCases();
      setCases(res.cases);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setLoadingCases(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  const handleCopyPs = async () => {
    try {
      await navigator.clipboard.writeText(POWERSHELL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleEvaluatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await lanaApi.evaluateOvhPolicy({
        featureFlagEnabled,
        endpoint,
        modelId,
        dataClass,
        budgetRemainingEur: Number(budgetRemainingEur),
        estimatedCostEur: Number(estimatedCostEur),
        apiRoute,
        storeParam,
        secretRef,
      });
      setSimResult(res);
    } catch (err: any) {
      onError(err.message);
    }
  };

  const handleRunOpenAiSdk = async () => {
    if (!sdkPrompt.trim() || sdkLoading) return;
    setSdkLoading(true);
    setSdkOutput(null);
    try {
      const openai = new OpenAI({
        apiKey: 'server-side',
        baseURL: `${window.location.origin}/api/openai/`,
        dangerouslyAllowBrowser: true,
      });
      const response = await openai.chat.completions.create({
        model: 'models/gemini-4-hydrogen',
        messages: [
          {
            role: 'system',
            content:
              'Du bist der technische Assistent von Lana KI. Antworte präzise auf Deutsch anhand der Architektur-Entscheidungen.',
          },
          { role: 'user', content: sdkPrompt.trim() },
        ],
      });
      setSdkOutput(response.choices?.[0]?.message?.content || 'Keine Antwort erhalten.');
    } catch (err: any) {
      onError(err.message || 'OpenAI-SDK-Aufruf fehlgeschlagen.');
    } finally {
      setSdkLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 [text-wrap:balance]">
          OVHcloud AI Endpoints — Read-only-Übergabe &amp; SDK-Kompatibilität
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Offline-Policy-Prüfung ohne Netzwerkzugriff auf OVHcloud sowie Test des bestehenden OpenAI-kompatiblen
          Gateways.
        </p>
      </div>

      {/* Status & Blockers */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Abschlussstatus der Übergabe</h2>
            <p className="text-xs text-slate-500 mt-0.5">Kein automatisches Patchen, Standard-Flag deaktiviert</p>
          </div>
          <dl className="divide-y divide-slate-200 text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-slate-600">changes_applied</dt>
              <dd className="font-mono font-medium text-slate-900">{String(snapshot.ovhStatus.changesApplied)}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-slate-600">remote_changes_applied</dt>
              <dd className="font-mono font-medium text-slate-900">{String(snapshot.ovhStatus.remoteChangesApplied)}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-slate-600">live_router_test</dt>
              <dd className="font-mono font-medium text-amber-700">{snapshot.ovhStatus.liveRouterTest}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-slate-600 shrink-0">Kepler Basis-URL</dt>
              <dd className="font-mono text-xs text-slate-800 truncate">{snapshot.ovhStatus.endpoint}</dd>
            </div>
          </dl>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="text-xs font-medium text-slate-700">Lokaler PowerShell-7 Read-only-Audit</div>
            <div className="bg-slate-900 text-slate-100 rounded-lg p-3 font-mono text-xs flex items-center justify-between gap-2">
              <code className="truncate">{POWERSHELL_CMD}</code>
              <button
                type="button"
                onClick={handleCopyPs}
                className="p-1.5 text-slate-300 hover:text-white shrink-0 cursor-pointer"
                aria-label="PowerShell-Befehl kopieren"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Offene Blocker vor Rollout</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Erforderlich vor Aktivierung: Repository-Verifikation, geprüfter Diff, separates Budget &amp; Backup
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {snapshot.ovhStatus.blockers.map((blocker, idx) => (
              <div key={idx} className="px-6 py-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ShieldAlert
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      blocker.priority === 'P0' ? 'text-red-600' : 'text-amber-600'
                    }`}
                  />
                  <div>
                    <div className="text-xs font-mono font-semibold text-slate-900">{blocker.priority}</div>
                    <div className="text-sm text-slate-700 mt-0.5">{blocker.description}</div>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-500 whitespace-nowrap shrink-0">
                  {blocker.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7 Synthetic Policy Cases */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">7 Synthetische Policy-Prüffälle (Offline)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Prüft Feature-Flag, Modell-Freigabe, Datenklassen, Budget, store=false und Telemetrie-Redaktion ohne
              Netzwerkzugriff.
            </p>
          </div>
          <button
            type="button"
            onClick={loadCases}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Erneut prüfen</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Fall</th>
                <th className="py-3 px-4">Prüfregel &amp; Begründung</th>
                <th className="py-3 px-4">Erwartet</th>
                <th className="py-3 px-4">Ergebnis</th>
                <th className="py-3 px-4">Telemetrie frei von Prompts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {loadingCases ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-slate-500 text-xs">
                    Führe Policy-Prüffälle aus...
                  </td>
                </tr>
              ) : (
                cases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap align-top">
                      {c.id}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <div className="font-medium text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{c.reason}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 align-top whitespace-nowrap">
                      {c.expectedDecision}
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium ${
                          c.passed ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {c.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {c.actualDecision}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 align-top whitespace-nowrap">
                      {c.telemetryRedacted ? 'VERIFIED' : 'LEAK'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Policy Sandbox + Live OpenAI SDK Gateway Test */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleEvaluatePolicy}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Policy-Simulator (Offline)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Einzelne Routing-Anfrage gegen die Übergabe-Kriterien testen
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex items-center gap-2 font-medium text-slate-800 sm:col-span-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featureFlagEnabled}
                onChange={(e) => setFeatureFlagEnabled(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>OVHcloud Feature-Flag aktiviert (Standard: aus)</span>
            </label>

            <div className="sm:col-span-2">
              <span className="block font-medium text-slate-700 mb-1">Basis-Endpunkt</span>
              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <span className="block font-medium text-slate-700 mb-1">Modell-ID</span>
              <input
                type="text"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <span className="block font-medium text-slate-700 mb-1">Datenklasse</span>
              <select
                value={dataClass}
                onChange={(e) => setDataClass(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="PUBLIC">PUBLIC</option>
                <option value="INTERNAL_NON_PII">INTERNAL_NON_PII</option>
                <option value="PII_CONFIDENTIAL">PII_CONFIDENTIAL</option>
              </select>
            </div>

            <div>
              <span className="block font-medium text-slate-700 mb-1">Schnittstelle</span>
              <select
                value={apiRoute}
                onChange={(e) => setApiRoute(e.target.value as '/chat/completions' | '/responses')}
                className="w-full px-3 py-2 font-mono text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="/responses">/responses</option>
                <option value="/chat/completions">/chat/completions</option>
              </select>
            </div>

            <div>
              <span className="block font-medium text-slate-700 mb-1">Secret-Referenz</span>
              <input
                type="text"
                value={secretRef}
                onChange={(e) => setSecretRef(e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <span className="block font-medium text-slate-700 mb-1">Restbudget (EUR)</span>
              <input
                type="number"
                step="0.01"
                value={budgetRemainingEur}
                onChange={(e) => setBudgetRemainingEur(e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs border border-slate-300 rounded-lg tabular-nums"
              />
            </div>

            <div>
              <span className="block font-medium text-slate-700 mb-1">Geschätzte Kosten (EUR)</span>
              <input
                type="number"
                step="0.01"
                value={estimatedCostEur}
                onChange={(e) => setEstimatedCostEur(e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs border border-slate-300 rounded-lg tabular-nums"
              />
            </div>

            {apiRoute === '/responses' && (
              <label className="flex items-center gap-2 font-medium text-slate-800 sm:col-span-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={storeParam}
                  onChange={(e) => setStoreParam(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>store=true (für /responses muss store=false gesetzt sein)</span>
              </label>
            )}
          </div>

          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            Policy prüfen
          </button>

          {simResult && (
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">Entscheidung</span>
                <span
                  className={`font-mono font-semibold ${
                    simResult.decision === 'ALLOW' ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {simResult.decision}
                </span>
              </div>
              <p className="text-slate-700">{simResult.reason}</p>
              <pre className="p-2.5 bg-slate-900 text-slate-100 rounded font-mono text-[11px] overflow-x-auto">
                {JSON.stringify(simResult.telemetryRecord, null, 2)}
              </pre>
            </div>
          )}
        </form>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                OpenAI-SDK-Transport-Test (<code className="font-mono text-sm">/api/openai/chat/completions</code>)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live-Test des konfigurierbaren OpenAI-kompatiblen Clients gegen das serverseitige Gemini-Gateway.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Test-Anfrage</label>
              <textarea
                rows={3}
                value={sdkPrompt}
                onChange={(e) => setSdkPrompt(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="button"
              onClick={handleRunOpenAiSdk}
              disabled={sdkLoading || !sdkPrompt.trim()}
              className="px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {sdkLoading ? 'Anfrage läuft...' : 'Über OpenAI SDK senden'}
            </button>

            {sdkOutput && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {sdkOutput}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 text-xs text-slate-500">
            Hinweis: Dieser Test nutzt ausschließlich das lokale Server-Proxy-Gateway für Gemini-Modelle — es werden
            keine Zugangsdaten an OVHcloud gesendet.
          </div>
        </div>
      </section>
    </div>
  );
};
