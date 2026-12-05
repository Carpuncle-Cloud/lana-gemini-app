# R0-Installationsprüfung Carpuncle Cloud · Lana KI · ki_game

Stand: 30.11.2026, 06:02–06:08 UTC (07:02–07:08 MEZ) · Art: nur lesend (R0) · Auftrag: LANA-20261130-R0-INSTALLCHECK · Ausführung: Claude-Sitzung (nicht Steuerzentrale, kein Master-Write)

## Ergebnis

- Lana-Kern (lana-ki.service, v0.2.0) läuft auf allen drei geprüften Servern: carpuncle-cloud, carpuncle-server, carpuncle-vps. /health liefert jeweils HTTP 200. LIVE_VERIFIED.
- Lokales Modell: nur auf carpuncle-cloud (Qwen3-4B, llama.cpp, CPU). Testanfrage auf Deutsch beantwortet („Berlin.“, 2 s). LIVE_VERIFIED.
- ki_game V0.1 (python-world, apartment-01, Aria) ist auf keinem Server installiert. Auf carpuncle-server läuft seit 29.11. ein nicht dokumentierter Dienst carpu-world (127.0.0.1:18080).
- Cloudflare: 8 Worker, 1 D1-Datenbank (lana-memory). gateway.lana-ki.de/health 200, POST /mcp ohne Token 401. Kein cloudflared-Prozess auf den Servern.
- carpuncle-laptop (MCP-Host) wurde nicht per SSH geprüft (NOT_RUN): Adresse widersprüchlich, Leseprobe abgelehnt.

## Was ist was (Quellen: Master-State D-PRODUCT 04.11., Memory 21.11./24.11., Projektanweisungen)

- **Carpuncle Cloud**: Gesamtprojekt und Betriebsbasis von Thomas – Geräte (carpuncle-pc, -laptop dauerhaft; -cloud, -server, -vps Zusatzkapazität; -pixel Client; -m365 befristet), Cloudflare (Domains, Worker, D1, R2), Microsoft 365, Google Cloud, Azure.
- **Lana KI**: geplante eigene private Steuer- und Entwicklungs-KI mit eigenem Modell (llama.cpp/GGUF, kein Ollama), Gedächtnis, Werkzeugen, MCP-Zugang über gateway.lana-ki.de; ohne stillen bezahlten Fallback.
- **ki_game** (Lana Virtual World): das Spiel darauf, später zur Finanzierung. Erster Meilenstein V0.1: apartment-01, Wohnzimmer, Spieler Thomas, erwachsene KI-Figur Aria, echte Modellantwort, dauerhaftes Gedächtnis.

## Geräte

| Gerät | Rolle | Erreichbar | System | Ressourcen | Lana-Kern | Detail | Modell | ki_game V0.1 | Evidenz |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| carpuncle-cloud | Zusatzkapazität · aktiver Lana-Knoten | SSH OK | Debian 13 · Kernel 6.12.117 · seit 11 Tagen an | 16 Kerne · 31 GB RAM (26 frei) · 744 GB frei · keine GPU | läuft | v0.2.0 · /health 200 | Qwen3-4B antwortet (CPU) | fehlt | LIVE_VERIFIED |
| carpuncle-server | Zusatzkapazität | SSH OK | Debian 13 · Kernel 6.12.113 · seit 5 Wochen an | 12 Kerne · 23 GB RAM (22 frei) · 559 GB frei · keine GPU | läuft | v0.2.0 · /health 200 | keins (nutzt carpuncle-cloud) | fehlt | LIVE_VERIFIED |
| carpuncle-vps | Zusatzkapazität | SSH OK | Debian 13 · Kernel 6.12.113 · seit 6 Wochen an | 4 Kerne · 8 GB RAM (7 frei) · 177 GB frei · keine GPU | läuft | v0.2.0 · /health 200 | keins | fehlt | LIVE_VERIFIED |
| carpuncle-laptop | dauerhafte Basis · MCP-Host | nicht geprüft | Ubuntu 26.04 (Stand 06.11.) | — | nicht geprüft | 26.11.: lana-backend, lana-health, lana-mcp-http, lana-slack aktiv; lana-ki.service aus | nicht geprüft | nicht geprüft | NOT_RUN · DOCUMENTED 26.11. |
| carpuncle-pc | dauerhafte Basis · Skripte, ENV, GPU | Dateizugriff über Desktop-App | Windows (Gerätename Carpuncle-Pc) | RTX 4060 8 GB (berichtet 05.11.) | nicht vorgesehen | lana.exe und lana-mcp unter Tools vorhanden | Dateien da: llama-server b10107 Vulkan + Qwen3-8B (5,03 GB); Laufzeit nicht geprüft | Code-Vorarbeit als Dateien | LIVE_VERIFIED (Dateien) · NOT_RUN (Laufzeit) |
| carpuncle-m365 | befristetes Windows-Testgerät (bis ca. 20.12.) | nicht geprüft | Windows 365 Cloud-PC | — | nicht geprüft | 29.11.: Name nicht auflösbar (DNS-Fehler) | — | nicht geprüft | DOCUMENTED 29.11. |
| carpuncle-pixel | mobiler Client (kein Server) | nicht geprüft | Android 14 | — | nicht vorgesehen | 29.11.: SSH OK über Proxy | — | nicht vorgesehen | DOCUMENTED 29.11. |

## Installationsmatrix

| Komponente | Bereich | cloud | server | vps | laptop | pc |
| --- | --- | --- | --- | --- | --- | --- |
| Lana-Kern (lana-ki.service) | Lana KI | läuft · v0.2.0 | läuft · v0.2.0 | läuft · v0.2.0 | nicht geprüft | nicht vorgesehen |
| Lokales Modell (llama.cpp) | Lana KI | läuft · Qwen3-4B | fehlt | fehlt | nicht geprüft | Dateien da · Laufzeit nicht geprüft |
| Orchestrator (lana-orchestrator) | Lana KI | läuft · /health 200 | aus · Ziel :7534 ohne Dienst | aus · Ziel :7534 ohne Dienst | nicht geprüft | — |
| Chat-Prüfung (lana-chat-health) | Lana KI | fehlt | aktiv (Timer) | aktiv (Timer) | nicht geprüft | — |
| Selbstmeldung (lana-fleet-report) | Carpuncle Cloud | aktiv (Timer) | aktiv (Timer) | aktiv (Timer) | nicht geprüft | — |
| Claude-Runner (lana-claude-runner) | Carpuncle Cloud | fehlt | läuft | läuft | nicht geprüft | — |
| Cluster-Mesh (SSH-Weiterleitungen) | Carpuncle Cloud | läuft · 2 Dienste · Konflikt | Gegenstelle | Gegenstelle | Rückweg :22223 offen · Konflikt | — |
| cloudflared | Carpuncle Cloud | Programm da · kein Prozess | Programm da · kein Prozess | Programm da · kein Prozess | nicht geprüft | — |
| ki_game V0.1 (apartment-01, Aria) | ki_game | fehlt | fehlt | fehlt | nicht geprüft | Code-Vorarbeit als Dateien |
| carpu-world (carpu-world.service) | ungeklärt | nur Weiterleitung :18080 | läuft · seit 29.11. · ungeklärt | nur Weiterleitung :18080 | nicht geprüft | — |
| Node / Wrangler / PowerShell 7 | Carpuncle Cloud | Node 20.19 · Wrangler fehlt · pwsh fehlt | Node 22.23 · Wrangler 4.155 · pwsh 7.7 | Node 22.23 · Wrangler 4.155 · pwsh 7.7 | nicht geprüft | pwsh portabel da |

## Cloudflare und Endpunkte

| Art | Name | Ergebnis | Stand |
| --- | --- | --- | --- |
| Endpunkt | gateway.lana-ki.de/health | HTTP 200 | 30.11. 06:04 UTC |
| Endpunkt | gateway.lana-ki.de/mcp (ohne Token) | HTTP 401 missing_token | 30.11. 06:04 UTC |
| Endpunkt | auth.lana-ki.de/health | HTTP 200 | 30.11. 06:04 UTC |
| Endpunkt | lana-ki.app | HTTP 200 | 30.11. 06:04 UTC |
| Endpunkt | carpu.eu | HTTP 200 · Seite „carpuncle-vps · Carpuncle Cloud“ | 30.11. 06:05 UTC |
| Worker | ai-gateway-proxy | vorhanden | geändert 29.11.2026 |
| Worker | lana-ai-router | vorhanden | geändert 27.11.2026 |
| Worker | lana-ki-mcp-proxy | vorhanden | geändert 27.11.2026 |
| Worker | lana-ki-auth | vorhanden | geändert 27.11.2026 |
| Worker | lana-memory | vorhanden | geändert 27.11.2026 |
| Worker | lana-ki-landing | vorhanden | geändert 24.11.2026 |
| Worker | lana-ki-chat | vorhanden | geändert 16.11.2026 |
| Worker | embed-debugger | vorhanden | geändert 09.11.2026 |
| D1-Datenbank | lana-memory | vorhanden · 237.568 Byte | angelegt 20.11.2026 |

## Befunde (nichts geändert)

- **B1 KONFLIKT – SSH-Weiterleitungen trotz Vorgabe „keine Tunnel“** (LIVE_VERIFIED): Auf carpuncle-cloud laufen lana-mesh-server und lana-mesh-vps (ssh -R/-L, Ports 18080–18090); der Laptop-Rückweg :22223 ist offen. Vorgabe vom 24.11.: keine Tunnel, auch keine SSH-Rücktunnel. Cloudflare-Tunnel: keiner (kein cloudflared-Prozess). Nächster Schritt: Entscheidung Thomas: zulassen oder Rückbau (Rückbau = Netzwerk, Einzelfreigabe)
- **B2 DRIFT – carpu-world läuft, steht nicht im Master-State** (LIVE_VERIFIED): carpu-world.service auf carpuncle-server, angelegt 29.11. 18:10, aktiviert, nur 127.0.0.1:18080, nutzt Qwen3-4B über das Mesh. Weder ki_game V0.1 (apartment-01/Aria) noch im Master-State Rev. 87 erfasst. Nächster Schritt: Zuordnung klären: Teil von ki_game, eigener Zweig oder Test
- **B3 LÜCKE – ki_game V0.1 auf keinem Server installiert** (LIVE_VERIFIED): Kein world.py, keine apartment-01-Welt, keine Spieldatenbank auf cloud/server/vps. Auf den Servern liegen nur Importkopien von Start-LanaVirtualWorld v0.1/v0.1.1. Code-Vorarbeit liegt auf dem PC unter scripts\\agent-sync\\inbox\\…\\virtual-world; Figurengedächtnis-Werkzeuge stecken laut Master (27.11.) im MCP-Worker. Nächster Schritt: Installation auf carpuncle-cloud mit Backup und Test planen (eigener Auftrag)
- **B4 DRIFT – Lana-Kern auf cloud weicht von server/vps ab** (LIVE_VERIFIED): main.py: server und vps identisch (128 Zeilen), cloud 132 Zeilen mit Sicherung vom 29.11. 19:00. Master F-LANA-CORE-FLEET-PORTIERT (27.11.) nennt wortgleiche Fassung. Alle drei melden v0.2.0. Nächster Schritt: Diff cloud gegen server lesen, dann portieren oder dokumentieren
- **B5 DRIFT – Orchestrator auf server/vps zeigt ins Leere** (LIVE_VERIFIED): lana-orchestrator ist dort deaktiviert und auf 127.0.0.1:7534 konfiguriert; auf diesem Port lauscht nichts. Auf carpuncle-cloud läuft er gegen Qwen3-4B (:8080). Nächster Schritt: Ziel-URL auf den Mesh-Port 18081 setzen oder aus lassen
- **B6 KONFLIKT – Laptop-Adresse widersprüchlich, Laptop nicht geprüft** (NOT_RUN): .ssh\\config (geändert 29.11. 20:00) führt nur carpuncle-laptop mit einer neuen LAN-Adresse; Memory 23.11. nennt eine andere; lana_mesh.conf nutzt carpuncle-laptop.fritz.box (nicht auflösbar). Auf der neuen Adresse ist Port 22 offen, die Identität ist nicht bestätigt. Die SSH-Probe wurde abgelehnt und nicht ausgeführt. Nächster Schritt: Laptop-IP bestätigen, dann Host-Key-geprüfte Leseprobe
- **B7 HINWEIS – Kein Server hat eine GPU** (LIVE_VERIFIED): nvidia-smi fehlt auf allen drei Servern. Das lokale Modell läuft nur auf CPU (Qwen3-4B, Testantwort in 2 s). GPU nur im PC (RTX 4060). Nächster Schritt: —
- **B8 HINWEIS – .venv und Altdatei in lana-ki-Ordnern** (LIVE_VERIFIED): lana-ki.service startet aus /home/carpu/lana-ki/.venv; R-NO-VENV gilt laut Text für das Projekt. Auf carpuncle-vps liegt eine Datei „C:Tempfdroid.apk“ im lana-ki-Ordner. Nächster Schritt: Geltungsbereich R-NO-VENV klären
- **B9 HINWEIS – active-node.json seit 27.11. nicht mehr aktualisiert** (LIVE_VERIFIED): lana-fleet-status.timer ist deaktiviert (ersetzt durch Selbstmeldung an den Arbiter-Worker). Die Datei zeigt den Stand 27.11. 17:33 UTC. Nächster Schritt: Als historisch kennzeichnen

Ergänzung lokal (nicht im Dashboard): .ssh\\config führt carpuncle-laptop seit 29.11. 20:00 auf 192.168.2.74; Memory 23.11.: 192.168.178.101. Auf 192.168.2.74 ist Port 22 offen; auf carpuncle-cloud antwortet der Rückweg-Port 22223 mit einem Ubuntu-OpenSSH-Banner (passt zum Laptop, nicht bestätigt).

## Methode und Grenzen

- SSH als carpu aus der Linux-VM der Claude-Desktop-App auf Carpuncle-PC, Schlüssel und known_hosts.lana-mesh aus .ssh, StrictHostKeyChecking=yes, BatchMode. Keine Werte aus env gelesen; ExecStart-Zeilen mit Schwärzung langer Zeichenketten.
- Nicht geprüft: carpuncle-laptop, carpuncle-m365, carpuncle-pixel (Client), Laufzeit auf Carpuncle-PC (nur Dateien), MCP mit Token (initialize/tools/list), R2-Inhalte.
- Vorhanden ≠ getestet: „läuft“ heißt systemd aktiv plus /health 200; das ist kein End-to-End-Nachweis eines echten Auftrags.

status=R0_DONE | changes_applied=false (nur diese Berichtsdatei) | dry_run=n/a | readback=NOT_RUN | secrets_printed=false