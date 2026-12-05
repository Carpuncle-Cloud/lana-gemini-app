/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
import crypto from "crypto";
import {
  acquireLock,
  attemptLegacyWrite,
  commitStudioTurn,
  createDecisionRecord,
  ensureInitialized,
  evaluateOvhPolicy,
  getMemory,
  getSnapshot,
  getState,
  HistoricalWriteError,
  LockConflictError,
  releaseLock,
  resetStudioSession,
  runSevenSyntheticOvhCases,
  toggleDecisionStep,
  updateComponentState,
} from "./src/server/lanaEngine";

function isAllowedWsOrigin(req: any): boolean {
  const origin = req?.headers?.origin;
  if (!origin || typeof origin !== "string") return false;
  try {
    const parsed = new URL(origin);
    const h = parsed.hostname.toLowerCase();
    const appUrl = (process.env.APP_URL || "").trim();
    if (appUrl) {
      try {
        if (parsed.origin === new URL(appUrl).origin) return true;
      } catch {}
    }
    const xfh = String(req?.headers?.["x-forwarded-host"] || "").split(",")[0].trim().toLowerCase();
    if (xfh && parsed.host.toLowerCase() === xfh) return true;
    const isCloudRun = Boolean(process.env.K_SERVICE || appUrl);
    if (!isCloudRun && (h === "localhost" || h === "127.0.0.1")) return true;
    if (!isCloudRun) {
      const hostHeader = String(req?.headers?.host || "").split(",")[0].trim().toLowerCase();
      if (hostHeader && parsed.host.toLowerCase() === hostHeader) return true;
    }
    return h === "ai.studio" || h.endsWith(".ai.studio") || h === "aistudio.google.com";
  } catch {
    return false;
  }
}


class BoundedMap<K, V> extends Map<K, V> {
  maxEntries: number;
  constructor(maxEntries: number) {
    super();
    this.maxEntries = maxEntries;
  }
  set(key: K, value: V): this {
    if (this.has(key)) {
      this.delete(key);
    } else if (this.size >= this.maxEntries) {
      const oldest = this.keys().next().value;
      if (oldest !== undefined) this.delete(oldest);
    }
    return super.set(key, value);
  }
}


function stripHttpOptions(val: any): any {
  if (!val || typeof val !== "object") return val;
  if (Array.isArray(val)) return val.map(stripHttpOptions);
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(val)) {
    if (
      k === "httpOptions" ||
      k === "http_options" ||
      k === "__proto__" ||
      k === "constructor" ||
      k === "prototype" ||
      k === "cachedContent" ||
      k === "cached_content" ||
      k === "fileSearch" ||
      k === "file_search" ||
      k === "corpora" ||
      k === "semanticRetriever" ||
      k === "semantic_retriever"
    ) continue;
    if ((k === "fileData" || k === "file_data") && v && typeof v === "object") {
      const rawU = (v as any).fileUri ?? (v as any).file_uri;
      const u = typeof rawU === "string" ? rawU.trim() : "";
      if (!/^https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\//i.test(u)) continue;
    }
    out[k] = stripHttpOptions(v);
  }
  return out;
}

const LIVE_MODEL_RE = /^(?!.*\.\.)(?:models\/)?(?:gemini-|lyria-)[a-zA-Z0-9._-]{1,64}$/;
function safeLiveModel(model: unknown, fallback: string): string {
  if (typeof model !== "string" || !model) return fallback;
  if (!LIVE_MODEL_RE.test(model)) throw new Error("Invalid model name.");
  return model;
}


const MODEL_UPGRADES: Record<string, string> = {
  "gemini-2.5-flash": "gemini-3.5-flash-lite",
  "gemini-2.5-pro": "gemini-3.8-flash",
  "gemini-3-pro-preview": "gemini-3.1-pro-preview",
  "gemini-2.0-flash": "gemini-3-flash-preview",
  "gemini-2.0-flash-exp": "gemini-3-flash-preview",
  "gemini-3.5-flash": "gemini-2.5-flash-lite",
  "gemini-2.5-flash-preview-native-audio-dialog": "gemini-2.5-flash-native-audio-preview-12-2025",
  "gemini-2.5-flash-exp-native-audio-thinking-dialog": "gemini-2.5-flash-native-audio-preview-12-2025",
};

const ALLOWED_MODEL_RE = /^(?!.*\.\.)(?:models\/)?(?:gemini-|imagen-|veo-|lyria-|learnlm-|text-embedding-|gemini-embedding-)[a-zA-Z0-9._-]+$/;

function resolveModel(model?: string): string {
  if (!model) return "gemini-3-flash-preview";
  const hasPrefix = model.startsWith("models/");
  const bare = hasPrefix ? model.slice("models/".length) : model;
  const upgraded = MODEL_UPGRADES[bare];
  const candidate = upgraded ? (hasPrefix ? `models/${upgraded}` : upgraded) : model;
  if (!ALLOWED_MODEL_RE.test(candidate)) {
    throw new Error(`Disallowed model: ${candidate}`);
  }
  return candidate;
}

function serializeGenerateContentResponse(r: any) {
  const parts = r?.candidates?.[0]?.content?.parts || [];
  const execPart = parts.find((p: any) => p?.executableCode?.code);
  const resPart = parts.find((p: any) => p?.codeExecutionResult?.output);
  return {
    candidates: r?.candidates,
    promptFeedback: r?.promptFeedback,
    usageMetadata: r?.usageMetadata,
    modelVersion: r?.modelVersion,
    responseId: r?.responseId,
    text: r?.text,
    functionCalls: r?.functionCalls,
    data: r?.data,
    executableCode: r?.executableCode ?? execPart?.executableCode?.code,
    codeExecutionResult: r?.codeExecutionResult ?? resPart?.codeExecutionResult?.output,
  };
}

const chats = new BoundedMap<string, any>(200);
const videoOps = new BoundedMap<string, { op: any; ownerKey: string }>(100);

function getClientKey(req: any): string {
  const raw = req?.headers?.["x-client-id"];
  if (typeof raw === "string" && /^[a-zA-Z0-9_-]{8,128}$/.test(raw.trim())) {
    return `cid:${raw.trim()}`;
  }
  const xffParts = String(req?.headers?.["x-forwarded-for"] || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const xff = xffParts.length >= 2 ? xffParts[xffParts.length - 2] : (xffParts[0] || "");
  return `ip:${xff || req?.ip || req?.socket?.remoteAddress || "unknown"}`;
}

async function startServer() {
  const app = express();
  app.set("trust proxy", 2);
  const server = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use((req, _res, next) => {
    if (req.body && typeof req.body === "object") {
      req.body = stripHttpOptions(req.body);
    }
    next();
  });

  for (const dir of ["examples", "assets", "public"]) {
    const dirPath = path.join(process.cwd(), dir);
    if (fs.existsSync(dirPath)) {
      app.use(`/${dir}`, express.static(dirPath));
    }
  }

  ensureInitialized();

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", hasKey: Boolean(process.env.GEMINI_API_KEY || process.env.API_KEY) });
  });

  app.get("/api/lana/snapshot", (_req, res) => {
    try {
      return res.json(getSnapshot());
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to load Lana KI snapshot." });
    }
  });

  app.post("/api/lana/lock/acquire", (req, res) => {
    try {
      const { actor, operation, expectedRevision } = req.body || {};
      if (typeof actor !== "string" || !actor.trim()) {
        return res.status(400).json({ error: "Akteur-Name erforderlich." });
      }
      const lock = acquireLock(
        actor.trim(),
        typeof operation === "string" && operation.trim() ? operation.trim() : "Manuelle Schreibsperre",
        typeof expectedRevision === "number" ? expectedRevision : undefined
      );
      return res.json({ lock, snapshot: getSnapshot() });
    } catch (error: any) {
      const code = error instanceof LockConflictError ? error.statusCode : 500;
      return res.status(code).json({ error: error.message });
    }
  });

  app.post("/api/lana/lock/release", (req, res) => {
    try {
      const { actor, lockId } = req.body || {};
      const released = releaseLock(typeof actor === "string" ? actor.trim() : "", typeof lockId === "string" ? lockId : undefined);
      return res.json({ released, snapshot: getSnapshot() });
    } catch (error: any) {
      const code = error instanceof LockConflictError ? error.statusCode : 500;
      return res.status(code).json({ error: error.message });
    }
  });

  app.post("/api/lana/state/component", (req, res) => {
    try {
      const { actor, componentId, status, verification, expectedRevision } = req.body || {};
      if (typeof actor !== "string" || typeof componentId !== "string") {
        return res.status(400).json({ error: "actor und componentId sind erforderlich." });
      }
      const allowedStatuses = ["OPERATIONAL", "OFFLINE", "BLOCKED", "TESTED"];
      const allowedVerification = ["LIVE_VERIFIED", "OFFLINE_VERIFIED", "UNVERIFIED"];
      if (!allowedStatuses.includes(status) || !allowedVerification.includes(verification)) {
        return res.status(400).json({ error: "Ungültiger Status oder Verifizierungs-Wert." });
      }
      updateComponentState({
        actor: actor.trim(),
        componentId: componentId.trim(),
        status,
        verification,
        expectedRevision: typeof expectedRevision === "number" ? expectedRevision : undefined,
      });
      return res.json({ snapshot: getSnapshot() });
    } catch (error: any) {
      const code = error instanceof LockConflictError ? error.statusCode : 400;
      return res.status(code).json({ error: error.message });
    }
  });

  app.post("/api/lana/legacy-write-test", (req, res) => {
    try {
      const { target, actor } = req.body || {};
      const allowedTarget = target === "config/lana-master-state.json" ? "config/lana-master-state.json" : "STATE/master.json";
      attemptLegacyWrite(allowedTarget, typeof actor === "string" && actor.trim() ? actor.trim() : "Legacy-Probe");
    } catch (error: any) {
      const code = error instanceof HistoricalWriteError ? error.statusCode : 403;
      return res.status(code).json({
        blocked: true,
        error: error.message,
        snapshot: getSnapshot(),
      });
    }
  });

  app.post("/api/lana/decisions", (req, res) => {
    try {
      const { actor, title, scope, decision, rationale, positiveConsequences, negativeConsequences, implementationSteps } = req.body || {};
      if (typeof title !== "string" || !title.trim() || typeof decision !== "string" || !decision.trim()) {
        return res.status(400).json({ error: "Titel und Entscheidungstext sind erforderlich." });
      }
      const record = createDecisionRecord({
        actor: typeof actor === "string" && actor.trim() ? actor.trim() : "Lana-Orchestrator",
        title,
        scope: typeof scope === "string" ? scope : "architecture",
        decision,
        rationale: typeof rationale === "string" ? rationale : "",
        positiveConsequences: Array.isArray(positiveConsequences) ? positiveConsequences.map(String) : [],
        negativeConsequences: Array.isArray(negativeConsequences) ? negativeConsequences.map(String) : [],
        implementationSteps: Array.isArray(implementationSteps) ? implementationSteps.map(String) : [],
      });
      return res.json({ record, snapshot: getSnapshot() });
    } catch (error: any) {
      const code = error instanceof LockConflictError ? error.statusCode : 500;
      return res.status(code).json({ error: error.message });
    }
  });

  app.patch("/api/lana/decisions/:id/step", (req, res) => {
    try {
      const { actor, stepId } = req.body || {};
      if (typeof stepId !== "string" || !stepId) {
        return res.status(400).json({ error: "stepId erforderlich." });
      }
      const record = toggleDecisionStep({
        actor: typeof actor === "string" && actor.trim() ? actor.trim() : "Lana-Orchestrator",
        decisionId: req.params.id,
        stepId,
      });
      return res.json({ record, snapshot: getSnapshot() });
    } catch (error: any) {
      const code = error instanceof LockConflictError ? error.statusCode : 400;
      return res.status(code).json({ error: error.message });
    }
  });

  app.post("/api/lana/studio/reset", (req, res) => {
    try {
      const actor = typeof req.body?.actor === "string" && req.body.actor.trim() ? req.body.actor.trim() : "Multi-Agent-Orchestrator";
      resetStudioSession(actor);
      return res.json({ snapshot: getSnapshot() });
    } catch (error: any) {
      const code = error instanceof LockConflictError ? error.statusCode : 500;
      return res.status(code).json({ error: error.message });
    }
  });

  app.post("/api/lana/studio/turn", async (req, res): Promise<any> => {
    const startMs = Date.now();
    try {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      if (!apiKey) {
        return res.status(503).json({
          error: "GEMINI_API_KEY ist nicht konfiguriert. Bitte fügen Sie den Schlüssel unter Settings > Secrets hinzu.",
        });
      }

      const { mode, targetCharacterId, playerMessage, actor } = req.body || {};
      const cleanMode = mode === "autonomous" ? "autonomous" : "player";
      const cleanActor = typeof actor === "string" && actor.trim() ? actor.trim() : "Multi-Agent-Orchestrator";

      if (cleanMode === "player" && (typeof playerMessage !== "string" || !playerMessage.trim())) {
        return res.status(400).json({ error: "Nachricht darf nicht leer sein." });
      }

      const memory = getMemory();
      const state = getState();
      const charIds = ["COMP-CHAR-ELENA", "COMP-CHAR-MIRA", "COMP-CHAR-SORA"];
      const characterBriefs = charIds
        .map((id) => {
          const m = memory.components[id];
          const s = state.components[id];
          return `- ${id} (${m?.name}): Persönlichkeit: ${m?.personality} | Aktuelle Stimmung: ${s?.mood} | Ziel: ${s?.activeGoal} | Erinnerungen: ${(m?.memories || []).join(" ; ")}`;
        })
        .join("\n");

      const recentHistory = memory.chatHistory
        .slice(-10)
        .map((t) => `[${t.speakerName}]: ${t.text}`)
        .join("\n");

      const prompt =
        cleanMode === "autonomous"
          ? `Szene: ${memory.worldContext.sceneTitle} — ${memory.worldContext.sceneSummary}\nAtmosphäre: ${memory.worldContext.atmosphere}\n\nCharaktere:\n${characterBriefs}\n\nBisheriger Verlauf:\n${recentHistory}\n\nAufgabe (Phase 3 Multi-Agent-Dialog): Lass zwei der Charaktere (Elena, Mira oder Sora) selbstständig, glaubwürdig und ohne vorgefertigte Phrasen auf den bisherigen Kontext und aufeinander reagieren. Aktualisiere die Szene, die Stimmung und speichere maximal eine prägnante neue Erinnerung pro reagierendem Charakter.`
          : `Szene: ${memory.worldContext.sceneTitle} — ${memory.worldContext.sceneSummary}\nAtmosphäre: ${memory.worldContext.atmosphere}\n\nCharaktere:\n${characterBriefs}\n\nBisheriger Verlauf:\n${recentHistory}\n\nSpieler sagt${targetCharacterId && memory.components[targetCharacterId] ? ` (gerichtet an ${memory.components[targetCharacterId].name})` : " (an die Runde)"}: "${String(playerMessage).trim()}"\n\nAufgabe: Erzeuge 1 bis 2 authentische, vollständig kontextbasierte Antworten auf Deutsch (keine Floskeln, direkt auf Persönlichkeit, Ziele und Erinnerungen abgestimmt). Wenn passend, reagiert eine zweite Figur kurz auf die erste.`;

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Du bist der Multi-Agent-Orchestrator der Lana KI Kontext-Engine. Schreibe präzise, lebendige, natürliche deutsche Dialoge ohne Kitsch oder Meta-Kommentare. Jeder Charakter spricht streng aus seiner Persönlichkeit, seinen Zielen und seinen Erinnerungen heraus.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    componentId: {
                      type: Type.STRING,
                      description: "Muss exakt eine der IDs COMP-CHAR-ELENA, COMP-CHAR-MIRA oder COMP-CHAR-SORA sein.",
                    },
                    text: {
                      type: Type.STRING,
                      description: "Die gesprochene Antwort der Figur auf Deutsch (2-4 Sätze).",
                    },
                    mood: {
                      type: Type.STRING,
                      description: "Kurzes deutsches Stimmungs-Adjektiv, z.B. Nachdenklich, Neugierig, Gelassen.",
                    },
                    activeGoal: {
                      type: Type.STRING,
                      description: "Optional aktualisiertes Handlungsziel der Figur.",
                    },
                    newMemory: {
                      type: Type.STRING,
                      description: "Optionaler kurzer Fakt für das Langzeitgedächtnis der Figur aus diesem Zug.",
                    },
                  },
                  required: ["componentId", "text", "mood"],
                },
              },
              sceneSummary: {
                type: Type.STRING,
                description: "Aktualisierte knappe Zusammenfassung der aktuellen Situation (max 2 Sätze).",
              },
              atmosphere: {
                type: Type.STRING,
                description: "Aktualisierte Stimmung im Raum (3-5 Wörter).",
              },
            },
            required: ["replies", "sceneSummary", "atmosphere"],
          },
        },
      });

      const rawText = (response.text || "{}").trim();
      const parsed = JSON.parse(rawText);
      const now = new Date().toISOString();
      const validIds = new Set(charIds);

      const agentTurns = (Array.isArray(parsed.replies) ? parsed.replies : [])
        .filter((r: any) => validIds.has(r?.componentId) && typeof r?.text === "string" && r.text.trim())
        .slice(0, 2)
        .map((r: any, idx: number) => ({
          id: `turn-${crypto.randomUUID().slice(0, 8)}-${idx}`,
          timestamp: now,
          speakerId: r.componentId,
          speakerName: memory.components[r.componentId]?.name || r.componentId,
          role: "agent" as const,
          text: r.text.trim(),
          mood: typeof r.mood === "string" ? r.mood.trim() : undefined,
          memoryDelta: typeof r.newMemory === "string" ? r.newMemory.trim() : undefined,
        }));

      if (agentTurns.length === 0) {
        return res.status(502).json({ error: "Keine gültige Agenten-Antwort vom Modell erhalten." });
      }

      const playerTurn =
        cleanMode === "player"
          ? {
              id: `turn-${crypto.randomUUID().slice(0, 8)}-p`,
              timestamp: now,
              speakerId: "PLAYER",
              speakerName: "Spieler",
              role: "player" as const,
              text: String(playerMessage).trim(),
            }
          : undefined;

      const characterUpdates = (Array.isArray(parsed.replies) ? parsed.replies : [])
        .filter((r: any) => validIds.has(r?.componentId))
        .map((r: any) => ({
          componentId: r.componentId,
          mood: typeof r.mood === "string" ? r.mood.trim() : "Aufmerksam",
          activeGoal: typeof r.activeGoal === "string" && r.activeGoal.trim() ? r.activeGoal.trim() : undefined,
          newMemory: typeof r.newMemory === "string" && r.newMemory.trim() ? r.newMemory.trim() : undefined,
        }));

      const latencyMs = Date.now() - startMs;
      const usage = response.usageMetadata;

      commitStudioTurn({
        actor: cleanActor,
        playerTurn,
        agentTurns,
        sceneSummary: typeof parsed.sceneSummary === "string" ? parsed.sceneSummary.trim() : memory.worldContext.sceneSummary,
        atmosphere: typeof parsed.atmosphere === "string" ? parsed.atmosphere.trim() : memory.worldContext.atmosphere,
        characterUpdates,
        latencyMs,
        tokenUsage: usage
          ? {
              promptTokens: usage.promptTokenCount || 0,
              candidateTokens: usage.candidatesTokenCount || 0,
              totalTokens: usage.totalTokenCount || 0,
            }
          : undefined,
      });

      return res.json({ snapshot: getSnapshot(), latencyMs });
    } catch (error: any) {
      console.error("[Backend] /api/lana/studio/turn error:", error);
      const code = error instanceof LockConflictError ? error.statusCode : 500;
      return res.status(code).json({ error: error.message || "Multi-Agent-Zug fehlgeschlagen." });
    }
  });

  app.get("/api/lana/ovh/policy-cases", (_req, res) => {
    try {
      return res.json({ cases: runSevenSyntheticOvhCases() });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/lana/ovh/policy-evaluate", (req, res) => {
    try {
      const body = req.body || {};
      const result = evaluateOvhPolicy({
        featureFlagEnabled: Boolean(body.featureFlagEnabled),
        endpoint: typeof body.endpoint === "string" ? body.endpoint.trim() : "",
        modelId: typeof body.modelId === "string" ? body.modelId.trim() : "",
        dataClass: typeof body.dataClass === "string" ? body.dataClass.trim() : "UNKNOWN",
        budgetRemainingEur: Number(body.budgetRemainingEur ?? 0),
        estimatedCostEur: Number(body.estimatedCostEur ?? 0),
        apiRoute: body.apiRoute === "/responses" ? "/responses" : "/chat/completions",
        storeParam: body.storeParam,
        secretRef: typeof body.secretRef === "string" ? body.secretRef.trim() : "",
      });
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/generate-content", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const params = { ...req.body, model: resolveModel(req.body?.model) };
      const response = await ai.models.generateContent(params);
      return res.json(serializeGenerateContentResponse(response));
    } catch (error: any) {
      console.error("[Backend] /api/generate-content error:", error);
      return res.status(500).json({ error: error.message || "Failed to generate content." });
    }
  });

  app.post("/api/generate-content-stream", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const params = { ...req.body, model: resolveModel(req.body?.model) };
      const stream = await ai.models.generateContentStream(params);
      res.setHeader("Content-Type", "application/x-ndjson");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      for await (const chunk of stream) {
        res.write(JSON.stringify(serializeGenerateContentResponse(chunk)) + "\n");
      }
      res.end();
    } catch (error: any) {
      console.error("[Backend] /api/generate-content-stream error:", error);
      if (!res.headersSent) {
        return res.status(500).json({ error: error.message || "Failed to stream content." });
      }
      res.end();
    }
  });

  app.post("/api/chat-message", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const { sessionId, model, config, history, message, msgConfig } = req.body || {};
      const ai = new GoogleGenAI({ apiKey });
      const chatKey = sessionId ? `${getClientKey(req)}:${String(sessionId).slice(0, 128)}` : "";
      let chat = chatKey ? chats.get(chatKey) : undefined;
      if (!chat) {
        chat = ai.chats.create({
          model: resolveModel(model),
          config,
          history,
        });
        if (chatKey) chats.set(chatKey, chat);
      }
      const response = await chat.sendMessage({ message, config: msgConfig });
      return res.json(serializeGenerateContentResponse(response));
    } catch (error: any) {
      console.error("[Backend] /api/chat-message error:", error);
      return res.status(500).json({ error: error.message || "Failed to send chat message." });
    }
  });

  app.post("/api/chat-stream", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const { sessionId, model, config, history, message, msgConfig } = req.body || {};
      const ai = new GoogleGenAI({ apiKey });
      const chatKey = sessionId ? `${getClientKey(req)}:${String(sessionId).slice(0, 128)}` : "";
      let chat = chatKey ? chats.get(chatKey) : undefined;
      if (!chat) {
        chat = ai.chats.create({
          model: resolveModel(model),
          config,
          history,
        });
        if (chatKey) chats.set(chatKey, chat);
      }
      const stream = await chat.sendMessageStream({ message, config: msgConfig });
      res.setHeader("Content-Type", "application/x-ndjson");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      for await (const chunk of stream) {
        res.write(JSON.stringify(serializeGenerateContentResponse(chunk)) + "\n");
      }
      res.end();
    } catch (error: any) {
      console.error("[Backend] /api/chat-stream error:", error);
      if (!res.headersSent) {
        return res.status(500).json({ error: error.message || "Failed to stream chat message." });
      }
      res.end();
    }
  });

  app.post("/api/count-tokens", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const params = { ...req.body, model: resolveModel(req.body?.model) };
      const response = await ai.models.countTokens(params);
      return res.json(response);
    } catch (error: any) {
      console.error("[Backend] /api/count-tokens error:", error);
      return res.status(500).json({ error: error.message || "Failed to count tokens." });
    }
  });

  app.post("/api/openai/chat/completions", async (req, res): Promise<any> => {
    try {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      if (!apiKey) {
        return res.status(503).json({
          error: { message: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets." },
        });
      }
      const safeBody = stripHttpOptions(req.body || {});
      const rawModel = String(safeBody?.model || "gemini-3-flash-preview").replace(/^models\//, "");
      const openaiBody: Record<string, any> = {
        model: resolveModel(rawModel),
        messages: Array.isArray(safeBody?.messages) ? safeBody.messages : [],
      };
      for (const k of [
        "temperature",
        "max_tokens",
        "max_completion_tokens",
        "top_p",
        "n",
        "stop",
        "tools",
        "tool_choice",
        "response_format",
        "reasoning_effort",
      ]) {
        if (safeBody[k] !== undefined) {
          openaiBody[k] = safeBody[k];
        }
      }
      const upstream = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(openaiBody),
          redirect: "error",
        }
      );
      const data = await upstream.json().catch(() => ({}));
      return res.status(upstream.status).json(data);
    } catch (error: any) {
      console.error("[Backend] /api/openai/chat/completions error:", error);
      return res.status(500).json({ error: { message: error.message || "Failed OpenAI completion." } });
    }
  });

  app.post("/api/embed-content", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const embedModel = resolveModel(req.body?.model === "text-embedding-004" ? "gemini-embedding-001" : (req.body?.model || "gemini-embedding-001"));
      const response = await ai.models.embedContent({ ...req.body, model: embedModel });
      return res.json(response);
    } catch (error: any) {
      console.error("[Backend] /api/embed-content error:", error);
      return res.status(500).json({ error: error.message || "Failed to embed content." });
    }
  });

  app.post("/api/generate-images", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const resolvedImgModel = resolveModel(req.body?.model || "imagen-3.0-generate-002");
      try {
        const response = await ai.models.generateImages({ ...req.body, model: resolvedImgModel });
        return res.json(response);
      } catch (imgErr: any) {
        console.warn("[Backend] generateImages failed, falling back to gemini-2.5-flash-image:", imgErr?.message);
        const fallbackResp = await ai.models.generateContent({
          model: "gemini-2.5-flash-image",
          contents: req.body?.prompt || "Generate image",
          config: {
            responseModalities: ["IMAGE", "TEXT"],
          },
        });
        const parts = fallbackResp?.candidates?.[0]?.content?.parts || [];
        const imgPart = parts.find((p: any) => p?.inlineData?.data);
        if (imgPart?.inlineData?.data) {
          return res.json({
            generatedImages: [
              {
                image: {
                  imageBytes: imgPart.inlineData.data,
                  mimeType: imgPart.inlineData.mimeType || "image/png",
                },
              },
            ],
          });
        }
        throw imgErr;
      }
    } catch (error: any) {
      console.error("[Backend] /api/generate-images error:", error);
      return res.status(500).json({ error: error.message || "Failed to generate images." });
    }
  });

  app.post("/api/generate-videos", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const body = { ...req.body };
      delete body.video;
      if (body.video && typeof body.video === 'object') { const c = { ...body.video }; delete c.uri; delete c.videoUri; body.video = Object.keys(c).length ? c : undefined; }
      delete body.source;
      body.model = resolveModel(body.model || "veo-3.1-fast-generate-preview");
      const op = await ai.models.generateVideos(body);
      if (op.name) {
        videoOps.set(op.name, { op, ownerKey: getClientKey(req) });
      }
      return res.json({
        name: op.name,
        done: op.done,
        metadata: op.metadata,
        error: op.error,
        response: op.response,
      });
    } catch (error: any) {
      console.error("[Backend] /api/generate-videos error:", error);
      return res.status(500).json({ error: error.message || "Failed to start video generation." });
    }
  });

  app.post("/api/videos-operation", async (req, res): Promise<any> => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
        });
      }
      const ai = new GoogleGenAI({ apiKey });
      const opName = req.body?.operation?.name;
      const storedOp = opName ? videoOps.get(opName) : undefined;
      if (!storedOp) {
        return res.status(404).json({ error: "Video operation not found on server." });
      }
      const op = await ai.operations.getVideosOperation({ operation: storedOp.op });
      if (op.name) {
        videoOps.set(op.name, { op, ownerKey: getClientKey(req) });
      }
      const responseCopy = op.response ? JSON.parse(JSON.stringify(op.response)) : undefined;
      if (op.done && responseCopy?.generatedVideos) {
        for (const gv of responseCopy.generatedVideos) {
          if (gv.video?.uri) {
            const b64 = Buffer.from(gv.video.uri, "utf-8").toString("base64url");
            gv.video.uri = `/api/video-download?b64=${b64}`;
          }
        }
      }
      return res.json({
        name: op.name,
        done: op.done,
        metadata: op.metadata,
        error: op.error,
        response: responseCopy,
      });
    } catch (error: any) {
      console.error("[Backend] /api/videos-operation error:", error);
      return res.status(500).json({ error: error.message || "Failed to poll video operation." });
    }
  });

  app.get("/api/video-download", (_req, res) => {
    res.status(404).json({ error: "Video download is not enabled for this applet." });
  });

  app.post("/api/maps-grounding", async (req, res): Promise<any> => {
    try {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      if (!apiKey) {
        return res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }
      const rawBody = stripHttpOptions({ ...(req.body?.requestBody || req.body || {}) });
      delete rawBody.model;
      rawBody.tools = [{ google_maps: {} }];
      const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent";
      const apiResponse = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(rawBody),
      });
      const data = await apiResponse.json().catch(() => ({}));
      return res.status(apiResponse.status).json(data);
    } catch (error: any) {
      console.error("[Backend] /api/maps-grounding error:", error);
      return res.status(500).json({ error: error.message || "Failed to execute maps grounding." });
    }
  });

  // WebSocket Relay for ai.live.connect & ai.live.music.connect
  const wss = new WebSocketServer({ server, path: "/api/live-ws", maxPayload: 16 * 1024 * 1024 });

  wss.on("connection", (ws: WebSocket, req: any) => {
    if (!isAllowedWsOrigin(req)) {
      ws.close(1008, "Origin not allowed");
      return;
    }
    let liveSession: any = null;
    let musicSession: any = null;
    let sessionReady = false;
    const pendingClientMessages: any[] = [];

    const safeSend = (payload: any) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(payload));
      }
    };

    const handleClientCommand = async (msg: any) => {
      try {
        const safeParams = stripHttpOptions(msg?.params);
        if (liveSession) {
          if (msg.type === "sendRealtimeInput") {
            liveSession.sendRealtimeInput(safeParams);
          } else if (msg.type === "sendClientContent") {
            liveSession.sendClientContent(safeParams);
          } else if (msg.type === "sendToolResponse") {
            liveSession.sendToolResponse(safeParams);
          } else if (msg.type === "close") {
            liveSession.close();
          }
        } else if (musicSession) {
          if (msg.type === "setWeightedPrompts") {
            await musicSession.setWeightedPrompts(safeParams);
          } else if (msg.type === "setMusicGenerationConfig") {
            await musicSession.setMusicGenerationConfig(safeParams);
          } else if (msg.type === "play") {
            musicSession.play();
          } else if (msg.type === "pause") {
            musicSession.pause();
          } else if (msg.type === "stop") {
            musicSession.stop();
          } else if (msg.type === "resetContext") {
            musicSession.resetContext();
          } else if (msg.type === "close") {
            musicSession.close();
          }
        }
      } catch (err: any) {
        console.error("[Backend WS] Command error:", err);
        safeSend({ type: "error", message: err?.message || String(err) });
      }
    };

    ws.on("message", async (rawData) => {
      try {
        const msg = JSON.parse(rawData.toString());
        if (msg.type === "connect_live") {
          const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
          if (!apiKey) {
            safeSend({ type: "error", message: "GEMINI_API_KEY is not configured on the server." });
            ws.close(1011, "Missing GEMINI_API_KEY");
            return;
          }
          const opts: any = { apiKey };
          const safeApiVersion = msg.apiVersion === "v1alpha" || msg.apiVersion === "v1beta" ? msg.apiVersion : undefined;
          if (safeApiVersion) {
            opts.apiVersion = safeApiVersion;
            opts.httpOptions = { apiVersion: safeApiVersion };
          }
          const ai = new GoogleGenAI(opts);
          const bufferedServerEvents: any[] = [];
          let connectedSent = false;

          const emitOrBuffer = (ev: any) => {
            if (connectedSent) {
              safeSend(ev);
            } else {
              bufferedServerEvents.push(ev);
            }
          };

          liveSession = await ai.live.connect({
            model: (msg.model === "gemini-2.0-flash-exp" || !msg.model)
              ? "gemini-2.5-flash-native-audio-preview-12-2025"
              : resolveModel(safeLiveModel(msg.model, "") || undefined),
            config: stripHttpOptions(msg.config),
            callbacks: {
              onopen: () => {},
              onmessage: (serverMsg: any) => {
                emitOrBuffer({ type: "message", data: serverMsg });
              },
              onerror: (err: any) => {
                emitOrBuffer({ type: "error", message: err?.message || err?.error?.message || String(err) });
              },
              onclose: (ev: any) => {
                emitOrBuffer({ type: "close", code: ev?.code || 1000, reason: ev?.reason || "" });
              },
            },
          });

          connectedSent = true;
          sessionReady = true;
          safeSend({ type: "connected", setupComplete: liveSession?.setupComplete || {} });
          for (const ev of bufferedServerEvents) {
            safeSend(ev);
          }
          while (pendingClientMessages.length > 0) {
            const nextMsg = pendingClientMessages.shift();
            await handleClientCommand(nextMsg);
          }
        } else if (msg.type === "connect_music") {
          const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
          if (!apiKey) {
            safeSend({ type: "error", message: "GEMINI_API_KEY is not configured on the server." });
            ws.close(1011, "Missing GEMINI_API_KEY");
            return;
          }
          const apiVersion = msg.apiVersion === "v1alpha" || msg.apiVersion === "v1beta" ? msg.apiVersion : "v1alpha";
          const ai = new GoogleGenAI({ apiKey, apiVersion, httpOptions: { apiVersion } });
          const bufferedServerEvents: any[] = [];
          let connectedSent = false;

          const emitOrBuffer = (ev: any) => {
            if (connectedSent) {
              safeSend(ev);
            } else {
              bufferedServerEvents.push(ev);
            }
          };

          musicSession = await (ai.live as any).music.connect({
            model: safeLiveModel(msg.model, "models/lyria-realtime-exp"),
            callbacks: {
              onopen: () => {},
              onmessage: (serverMsg: any) => {
                emitOrBuffer({ type: "message", data: serverMsg });
              },
              onerror: (err: any) => {
                emitOrBuffer({ type: "error", message: err?.message || err?.error?.message || String(err) });
              },
              onclose: (ev: any) => {
                emitOrBuffer({ type: "close", code: ev?.code || 1000, reason: ev?.reason || "" });
              },
            },
          });

          connectedSent = true;
          sessionReady = true;
          safeSend({ type: "connected" });
          for (const ev of bufferedServerEvents) {
            safeSend(ev);
          }
          while (pendingClientMessages.length > 0) {
            const nextMsg = pendingClientMessages.shift();
            await handleClientCommand(nextMsg);
          }
        } else {
          if (!sessionReady) {
            pendingClientMessages.push(msg);
          } else {
            await handleClientCommand(msg);
          }
        }
      } catch (err: any) {
        console.error("[Backend WS] Error:", err);
        safeSend({ type: "error", message: err?.message || String(err) });
      }
    });

    ws.on("close", () => {
      try {
        if (liveSession) liveSession.close();
      } catch (_e) {}
      try {
        if (musicSession) musicSession.close();
      } catch (_e) {}
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(["/server.cjs", "/server.cjs.map"], (_req: any, res: any) => res.status(404).end());
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Backend] Server running on http://localhost:${PORT}`);
  });
}

startServer();
