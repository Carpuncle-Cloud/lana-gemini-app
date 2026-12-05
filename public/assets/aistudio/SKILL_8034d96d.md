---
name: lana
description: Ein Skill für alles rund um Lana KI und Carpuncle Cloud – Betrieb, Server und Nodes (carpuncle-laptop, Carpuncle-PC, carpuncle-vps/-server/-cloud), MCP-Bridge und Gateway, Cloudflare Workers, Health-Report und Live-Audit, Azure/Google/Cloudflare-Prüfungen, Secrets und Key-Rotation, Connectoren (Notion, Linear, HubSpot, Canva, Drive, Slack), Modell-Runtime, Medien, Notitzbuch und Master-Dokument, Cloud-Ablage, Profil, Skill-Inventar, Master-State und Kontextvertrag, Masterplan und Quellenimport, PC-Neuinstallation, Governance, Änderungsfreigaben, MCP-/Projekt-/SQL-Prüfung, Shadow Drive, KI-Game-Backend und Thomas' Schreibstil. Verwende ihn bei jedem Auftrag, der Lana, Carpuncle, lana-ki.de, gateway.lana-ki.de, MCP, systemd-Dienste auf dem Laptop, einen Health- oder Statusbericht, eine Foundry-/Deployment-Fehlermeldung, Tokens oder ein Projekt-PowerShell-Skript betrifft – auch wenn der Name Lana nicht fällt.
---

# Lana KI

Ein Einstieg für alle Lana-Aufträge. Diese Datei enthält die Regeln, die immer gelten, und sagt, welchen Bereich du für die Facharbeit liest. Die Bereiche liegen unter `bereiche/<name>/BEREICH.md`. Sie sind die vollständigen früheren Einzel-Skills (Plugin 0.3.2, ergänzt in 0.5.0 um 13 weitere aus `C:\Carpuncle Cloud\Lana KI\skills` und in 0.6.0 um 4 Konto-Skills) und enthalten ihre eigenen `references/` und `scripts/`.

Lies bei jeder Lana-Aufgabe zuerst `bereiche/lana-kontextvertrag/BEREICH.md` (Pflichtkontext und Claims), danach nur die Bereiche, die der Auftrag braucht. Ein Bereichstext, der von „Skill `<name>`“ spricht, meint `bereiche/<name>/BEREICH.md`.

## Immer gültig

- **Sprache:** Deutsch, direkt, ergebnisorientiert. Thomas (carpu) ist der Auftraggeber.
- **Quellenrang:** aktuelle Anweisung von Thomas → im Auftrag bestätigte Korrektur → live geprüfter Bestand → kanonische Projektdatei → Memory/ältere Chats → unbestätigte Altdatei. Alte Berichte nie als aktuellen Betriebsstand ausgeben, sondern mit Datum nennen.
- **Nachweis:** `DOCUMENTED ≠ IMPLEMENTED ≠ TESTED ≠ PASS`. Eine gespeicherte Konfiguration, ein grünes Symbol, Exitcode 0 oder HTTP 200 beweisen keinen Betrieb. HTTP 404 beweist keine erfolgreiche Anmeldung. MCP gilt erst nach `initialize` und `tools/list` als verbunden, eine Integration erst nach einem echten Auftrag über den vorgesehenen Eingang.
- **Änderungen:** Istzustand prüfen → Sicherung der betroffenen Datei → DryRun/Diff → kleinste Änderung → Readback → Funktionstest → Protokoll (Auftrags-ID, Aktion, Ergebnis). Keine pauschalen Überschreibungen, Löschungen oder Rücksicherungen. Bevor du eine Datei ersetzt (auch eine systemd-Unit), lies den Bestand und sichere ihn. Der Ersatz von `lana-mcp.service` ohne Sicherung am 15.11.2026 ist das Gegenbeispiel.
- **Secrets:** nie anfordern, ausgeben, loggen oder in Dateien, Memory oder Repos schreiben, immer `[REDACTED]`. Nur Variablennamen und Existenz prüfen. Vorhandene Zugänge verwenden, nicht erneut erfragen. Subagenten bekommen nur die Felder ihres Auftrags, mit Auftrags-ID. Taucht ein Schlüssel oder ein Teil davon in einem Chat, Log oder einer Fehlermeldung auf, melde einen Rotationsanlass (`ROTATE_REQUIRED`). Die Rotation selbst braucht eine Freigabe (P3).
- **Kosten:** Cloud-Modellaufrufe nur mit geprüfter Deckung (Guthaben/Freikontingent) und wirksamem Kostenstopp. Sonst eigenes Modell verwenden. Kostenpflichtige Erweiterungen und Serverbestellungen nur auf ausdrücklichen Auftrag.
- **Plattformen:** GitLab bevorzugt, keine neue GitHub-Abhängigkeit, bestehende GitHub-Daten bleiben. Keine Cloudflare Tunnel erstellen oder einplanen. Der öffentliche Weg läuft über Cloudflare Workers.
- **Topologie:** Carpuncle-PC und carpuncle-laptop sind die dauerhafte Basis, der Laptop trägt MCP. carpuncle-vps, carpuncle-server und carpuncle-cloud sind wechselnde Zusatzkapazität: Prüfe Erreichbarkeit und Fähigkeit vor der Nutzung. Ihr Ausfall darf den Grundbetrieb nicht blockieren. Neue Server nur über geprüfte Konfiguration aufnehmen, Zuordnungen nicht raten. „Carpuncle Cloud“ ist das Gesamtprojekt, `carpuncle-cloud` ein einzelner Server.
- **Netz-Subagent:** darf DNS-Einträge und die R2-Speicherbelegung prüfen, keine R2-Objektinhalte. Er bekommt weder die vollständige `cloudflare.env` noch den Global API Key.
- **Skripte:** PowerShell 7 mit `#Requires -Version 7`, `$ErrorActionPreference = 'Stop'` und `Set-StrictMode -Version Latest`. In eingefügten Blöcken kein `exit`. Bash für Linux-Nodes als eigener, korrekt gequoteter Block.

## Risk-Gate (Kurzform)

| Stufe | Art | Ausführung |
|---|---|---|
| P0 | nur lesen | selbstständig |
| P1 | sichere Reparatur mit Backup | wenn der Auftrag es abdeckt |
| P2 | Konfiguration | Backup + Diff + Rollback, Auftrag muss es abdecken |
| P3 | Secret-Operation | nur mit ausdrücklicher Freigabe |
| P4 | DNS, Netzwerk, Firewall, SSH, Auth, Worker-Routen | nur mit ausdrücklicher Freigabe |
| P5 | destruktiv | nur mit ausdrücklicher Freigabe, nie per Glob |

Innerhalb erteilter Freigaben arbeitest du selbstständig bis zum geprüften Ergebnis. Liefere keine Anleitung, wenn du die Arbeit mit vorhandenen Werkzeugen selbst erledigen kannst. Details: `bereiche/lana-ops/BEREICH.md`.

## Welcher Bereich?

| Auftrag | Lies |
|---|---|
| Server, Nodes, SSH, Deploy, „baue X für Lana“, Control Plane | `bereiche/lana-ops/BEREICH.md` |
| Status, Health, Drift, Root Cause, vor produktiven Änderungen | `bereiche/live-state-audit/BEREICH.md` |
| Stündlicher/täglicher **Cloud Health Report** (Azure, Google Cloud, Cloudflare, Lana) | `bereiche/health-report/BEREICH.md` |
| MCP-Bridge auf carpuncle-laptop, systemd-Dienste, Port 8031, SSH-Rückverbindungen | `bereiche/laptop-mcp/BEREICH.md` |
| `gateway.lana-ki.de`, `/mcp`, 301-Schleife, Webhook-Gateway, Zonenregeln | `bereiche/lana-gateway/BEREICH.md` |
| Gesamtauftrag von Erkennen bis Cloud-Ablage | `bereiche/lana-pipeline/BEREICH.md` |
| Analyse, erster Blocker, Optionen abwägen | `bereiche/lana-reasoning/BEREICH.md` |
| Notion, Linear, HubSpot, Canva, Drive, Slack, Cloudflare-Connector, Azure-Testguthaben, **Azure Foundry 404 / DeploymentNotFound** | `bereiche/lana-connectors/BEREICH.md` (Azure Foundry: `references/azure-foundry-claude.md`) |
| Key rotieren, Token abgelaufen, ENV laden, Secret-Gate, Schlüssel im Chat sichtbar | `bereiche/lana-secrets/BEREICH.md` |
| Welches Modell, Runtime, Provider-Fallback | `bereiche/lana-ai-router/BEREICH.md` |
| Bild, Video, Sprache | `bereiche/lana-media/BEREICH.md` |
| Notitzbuch, Master-Dokument, Übergabe | `bereiche/lana-memory/BEREICH.md` |
| Ergebnis in Notion/Drive ablegen, Paket mit Prüfsumme | `bereiche/lana-cloud-ablage/BEREICH.md` |
| Profil anzeigen, ändern, exportieren | `bereiche/profil-verwalten/BEREICH.md` |
| Skill-Bestand, Duplikate, Abhängigkeiten | `bereiche/skill-inventar/BEREICH.md` |
| Text in Thomas' Stil schreiben oder korrigieren | `bereiche/writing-style-carpu/BEREICH.md` |
| Änderung planen: Risikoklasse, Freigabe, Backup, Diff, Rollback, Upgrade-Reihenfolge | `bereiche/lana-change-control/BEREICH.md` |
| Fleet- und Setup-Audit, Connector-/Plugin-Rechte, Windows-Agent, Cloud-IAM, Persona-/Memory-Isolation | `bereiche/lana-control-plane/BEREICH.md` |
| MCP-Server, Worker, Wrangler, SDK-Abhängigkeiten prüfen (Tools fehlen, ERESOLVE, Transport, Auth) | `bereiche/lana-review-mcp/BEREICH.md` |
| Projektstatus aus Dateien, Logs und echten Tests, widersprüchliche Erfolgsmeldungen | `bereiche/lana-review-project/BEREICH.md` |
| Gesamtstatus, Register, Verantwortlichkeiten, Statuslexikon | `bereiche/lana-governance/BEREICH.md` |
| Masterplan, Chat-/Dateiimport, Quellenabgleich, KI-Übergaben | `bereiche/lana-masterplan/BEREICH.md` |
| Projekt- und Archivordner, SKILL.md- und ZIP-Bestand inventarisieren | `bereiche/lana-inventory-sources/BEREICH.md` |
| Mehrere Apps gemeinsam nutzen (Quellensuche, Übergaben, Doku-Abgleich) | `bereiche/lana-connect-workspace/BEREICH.md` |
| Soziale Integration, HubSpot/Contacts/Outlook/Slack-Abläufe, Release-Audits | `bereiche/lana-ki-unified-operations/BEREICH.md` |
| API-Schlüssel aus Import-TXT in `env\<anbieter>.env` übernehmen (P3, nur mit Freigabe) | `bereiche/lana-api-env-importer/BEREICH.md` |
| Shadow Drive per WebDAV (Dateien ablegen, listen, holen) | `bereiche/shadow-drive-webdav/BEREICH.md` |
| KI-Game V0.1: Python/SQLite-Backend, private Memories, API-Contract | `bereiche/lana-game-v01/BEREICH.md` |
| SQLite-Schemata, Migrationen, Persona-Erinnerungen | `bereiche/lana-review-sql/BEREICH.md` |
| Pflichtkontext, Arbeits-Claims, Ordnerdisziplin, Rückschreiben (bei jeder Lana-Aufgabe zuerst) | `bereiche/lana-kontextvertrag/BEREICH.md` |
| Master-State lesen und per Patch ändern (`scripts\lana_master_sync.py`), Projektsteuerung | `bereiche/lana-master-sync/BEREICH.md` |
| Windows-Neuinstallation Carpuncle-PC, ACL von `.ssh`/`env`, Vorher-/Nachher-Inventur | `bereiche/carpuncle-neuinstallation/BEREICH.md` |
| Cloudflare verwalten (DNS, Workers, KV, D1, R2, Access) mit R0–R3 und DryRun | `bereiche/cloudflare-ai-admin/BEREICH.md` |
| **Dateien, Skills, Importe, Ordner anlegen/sortieren/aufräumen, Ordnerketten kürzen, lange Pfade (gilt bei jeder Dateiarbeit)** | `bereiche/ablage-ordnung/BEREICH.md` |
| Entra-/Microsoft-Tenant-Zugang prüfen, Zugriff verweigert, Gasteinladung zwischen Tenants | `bereiche/carpuncle-tenant-access-check/BEREICH.md` |
| Cloudflare über das Lana-Gateway (`/cf`) administrieren, DryRun zuerst | `bereiche/cloudflare/BEREICH.md` (Konflikt: Global API Key, siehe `CONFLICTS.md` #38) |
| Cloudflare-Bestand mit Lana abgleichen (Sync) | `bereiche/lana-cloudflare-sync/BEREICH.md` |
| Grok als zweiter Reviewer (Code, Logs, PowerShell, Architektur) | `bereiche/grok-engineer/BEREICH.md` |
| Eigene Lana-Steuerlogik über Connectoren, Azure-Testguthaben | `bereiche/lana-eigene-ki/BEREICH.md` |
| Key-Rotation vorbereiten und durchführen (R3, nur mit Einzelfreigabe) | `bereiche/lana-key-rotator/BEREICH.md` |
| Lana-Orchestrator: Architektur, Cloud-Integrationen, Connector-Profile, Übergaben, Import/Migration | `bereiche/lana-ki-orchestrator/BEREICH.md` |
| Medien-Pipeline (Bild, Video, Sprache erzeugen und ablegen) | `bereiche/lana-media-pipeline/BEREICH.md` |
| Knoten-Überwachung der carpuncle-Server | `bereiche/lana-node-monitor/BEREICH.md` |
| Notizen synchronisieren (Notizbuch ↔ Ablage) | `bereiche/lana-notiz-sync/BEREICH.md` |
| Vorschlagsschleife: Vorschlag → Freigabe → Umsetzung → Prüfung | `bereiche/lana-proposal-loop/BEREICH.md` |
| Quellen lesen, Gesamtplan erstellen, Lücken benennen | `bereiche/quellen-gesamtplan/BEREICH.md` |

Die in 0.5.0 hinzugekommenen Bereiche stammen aus Oktober 2026 und erwähnen teils GitHub, OpenAI oder Teams als Werkzeug. Es gelten die Regeln oben: GitLab statt neuer GitHub-Abhängigkeit, kein OpenAI-Konto mehr, kein Teams (`CONFLICTS.md` #34–#36). Löschen auf Shadow Drive oder anderswo bleibt P5.

Mehrere Bereiche sind normal. Ein Laptop-Dienst, der über das Gateway erreichbar werden soll, braucht zum Beispiel `laptop-mcp`, `lana-gateway` und `lana-secrets`.

## Stand und Widersprüche

Die Bereichstexte tragen Stände vom 08.10. bis 18.11.2026. Bevor du eine IP, einen Pfad, einen Worker-Namen oder einen Tunnel verwendest, prüfe `CONFLICTS.md` im Plugin-Wurzelordner. Wichtig sind vor allem diese Punkte:

- #29: Carpuncle-PC neu installiert. Pfadannahmen gelten erst nach frischem Readback.
- #30: Alte Gateway-Texte setzen einen Cloudflare Tunnel voraus. Das widerspricht der Vorgabe „keine Cloudflare Tunnel“.
- #31: Die Worker-Liste vom 15.11.2026 (`ai-gateway-proxy`, `embed-debugger`, `lana-ki-chat`) enthält `lana-core-mcp` und `lana-knowledge-private` nicht mehr.
- #32: Ob die SSH-Rückverbindungen des Laptops zulässig sind, ist offen.
- #37: carpuncle-cloud wurde neu bestellt (85.190.117.184). Die SSH-Konfiguration des PCs zeigt noch auf 85.190.121.168. Vor Nutzung Adresse, Benutzer und Hostschlüssel prüfen.

Ein Widerspruch bleibt sichtbar, bis Thomas entscheidet. Bis dahin gilt die vorsichtigere Lesart.

## Ausgabe

Beende einen Arbeitsauftrag mit:

```text
Geändert: …   Geprüft: …   Ergebnis: …   Noch offen: …
status=… changes_applied=… secrets_printed=false
```

Fachspezifische Formate (FIRST_BLOCKER, Pipeline-Protokoll, Health-Report, Ablage-Tabelle) stehen im jeweiligen Bereich.
