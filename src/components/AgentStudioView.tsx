import React, { useState } from 'react';
import { MessageSquare, RotateCcw, Send, Users } from 'lucide-react';
import type { LanaSnapshot } from '../types/lana';
import { lanaApi } from '../lib/api';
import { CHARACTER_PORTRAITS } from '../lib/portraits';

interface AgentStudioViewProps {
  snapshot: LanaSnapshot;
  activeActor: string;
  onSnapshotUpdate: (next: LanaSnapshot) => void;
  onError: (msg: string) => void;
}

const CHAR_IDS = ['COMP-CHAR-ELENA', 'COMP-CHAR-MIRA', 'COMP-CHAR-SORA'] as const;

export const AgentStudioView: React.FC<AgentStudioViewProps> = ({
  snapshot,
  activeActor,
  onSnapshotUpdate,
  onError,
}) => {
  const [targetId, setTargetId] = useState<string>('ALL');
  const [message, setMessage] = useState('');
  const [loadingMode, setLoadingMode] = useState<'player' | 'autonomous' | 'reset' | null>(null);
  const [lastLatency, setLastLatency] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || loadingMode) return;
    setLoadingMode('player');
    try {
      const res = await lanaApi.runStudioTurn({
        mode: 'player',
        targetCharacterId: targetId === 'ALL' ? undefined : targetId,
        playerMessage: message.trim(),
        actor: activeActor,
      });
      onSnapshotUpdate(res.snapshot);
      setLastLatency(res.latencyMs);
      setMessage('');
    } catch (err: any) {
      onError(err.message);
    } finally {
      setLoadingMode(null);
    }
  };

  const handleAutonomous = async () => {
    if (loadingMode) return;
    setLoadingMode('autonomous');
    try {
      const res = await lanaApi.runStudioTurn({
        mode: 'autonomous',
        actor: activeActor,
      });
      onSnapshotUpdate(res.snapshot);
      setLastLatency(res.latencyMs);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setLoadingMode(null);
    }
  };

  const handleReset = async () => {
    if (loadingMode) return;
    setLoadingMode('reset');
    try {
      const res = await lanaApi.resetStudio(activeActor);
      onSnapshotUpdate(res.snapshot);
      setLastLatency(null);
    } catch (err: any) {
      onError(err.message);
    } finally {
      setLoadingMode(null);
    }
  };

  const { worldContext, chatHistory } = snapshot.memory;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 [text-wrap:balance]">
            Multi-Agent-Kontextstudio (KI-Girlfriend-Spiel)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Dynamische Dialoge und Reaktionen entstehen vollständig aus Kontext, Gedächtnis und Zielen jeder Figur —
            ohne statische Vorlagen.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={Boolean(loadingMode)}
            onClick={handleAutonomous}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>{loadingMode === 'autonomous' ? 'Agenten reagieren...' : 'Autonome Reaktion'}</span>
          </button>
          <button
            type="button"
            disabled={Boolean(loadingMode)}
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Zurücksetzen</span>
          </button>
        </div>
      </div>

      {/* Character Roster (Phase 1 & 2: Personality, Memory, Goals, Consistent Portraits) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CHAR_IDS.map((id) => {
          const mem = snapshot.memory.components[id];
          const st = snapshot.state.components[id];
          if (!mem) return null;
          const portraitSrc = CHARACTER_PORTRAITS[id] || mem.portraitUrl || '';
          const isTargeted = targetId === id;

          return (
            <div
              key={id}
              className={`bg-white border rounded-xl overflow-hidden flex flex-col transition-colors ${
                isTargeted ? 'border-blue-600' : 'border-slate-200'
              }`}
            >
              <div className="aspect-square w-full bg-slate-100 overflow-hidden relative">
                {portraitSrc && !brokenImages[id] ? (
                  <img
                    src={portraitSrc}
                    alt={`${mem.name} Porträt`}
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenImages((prev) => ({ ...prev, [id]: true }))}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500">
                    <MessageSquare className="w-8 h-8 mb-2" />
                    <span className="text-sm font-medium text-slate-700">{mem.name}</span>
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <h2 className="text-lg font-semibold text-slate-900">{mem.name}</h2>
                    <span className="text-xs font-mono text-slate-500">{st?.mood || 'Bereit'}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">{mem.personality}</p>
                  <div className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Aktuelles Ziel:</span>{' '}
                    {st?.activeGoal || mem.goals?.[0]}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-medium text-slate-500">
                    Langzeitgedächtnis ({mem.memories?.length || 0})
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {(mem.memories || []).slice(-3).map((entry, idx) => (
                      <li key={idx} className="leading-snug">
                        • {entry}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setTargetId(isTargeted ? 'ALL' : id)}
                  className={`w-full py-2 px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    isTargeted
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isTargeted ? `Direkt adressiert (klicken für Alle)` : `${mem.name} direkt ansprechen`}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Context Engine & Live Dialogue Feed */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <div className="text-xs font-mono text-slate-500 mb-1">Kontext-Engine · Zug {worldContext.turnCount}</div>
            <h2 className="text-lg font-semibold text-slate-900">{worldContext.sceneTitle}</h2>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 mb-1">Aktueller Weltzustand</div>
            <p className="text-sm text-slate-700 leading-relaxed">{worldContext.sceneSummary}</p>
          </div>
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-500">Atmosphäre</span>
            <span className="font-medium text-slate-900">{worldContext.atmosphere}</span>
          </div>
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs tabular-nums">
            <span className="text-slate-500">Persistenz</span>
            <span className="font-mono text-slate-700">rev_{snapshot.state.revision}</span>
          </div>
          {lastLatency !== null && (
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs tabular-nums">
              <span className="text-slate-500">Letzte Modell-Latenz</span>
              <span className="font-mono text-slate-700">{lastLatency} ms</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/70">
            <div className="text-sm font-semibold text-slate-900">Laufender Gesprächsverlauf</div>
            <div className="text-xs text-slate-500">
              Adressat:{' '}
              <span className="font-medium text-slate-800">
                {targetId === 'ALL'
                  ? 'Alle Charaktere im Raum'
                  : snapshot.memory.components[targetId]?.name || targetId}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-5 max-h-[28rem] overflow-y-auto">
            {chatHistory.map((turn) => {
              const isPlayer = turn.role === 'player';
              return (
                <div
                  key={turn.id}
                  className={`flex flex-col ${isPlayer ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-xs text-slate-500 mb-1 flex items-center gap-2">
                    <span className="font-semibold text-slate-800">{turn.speakerName}</span>
                    {turn.mood && <span>· {turn.mood}</span>}
                    <span className="font-mono tabular-nums">
                      · {new Date(turn.timestamp).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div
                    className={`max-w-xl rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      isPlayer
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-900 border border-slate-200'
                    }`}
                  >
                    {turn.text}
                  </div>
                  {turn.memoryDelta && (
                    <div className="mt-1.5 text-xs text-slate-500">
                      Erinnerung gespeichert: {turn.memoryDelta}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSend} className="p-4 border-t border-slate-200 flex items-center gap-3 bg-white">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={Boolean(loadingMode)}
              placeholder="Schreibe etwas in die Szene (z. B. ein Vorschlag für heute Abend oder eine direkte Frage)..."
              className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!message.trim() || Boolean(loadingMode)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{loadingMode === 'player' ? 'Generiere...' : 'Senden'}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
