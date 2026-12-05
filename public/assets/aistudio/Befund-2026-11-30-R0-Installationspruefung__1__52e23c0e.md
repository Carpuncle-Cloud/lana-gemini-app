# R0-Installationsprüfung Carpuncle Cloud · Lana KI · ki_game (Fassung 3)

Stand: 30.11.2026, 07:02–07:50 MEZ · nur lesend (R0) · Auftrag: LANA-20261130-R0-INSTALLCHECK · Claude-Sitzung, nicht Steuerzentrale, kein Master-Write

## Ergebnis

- **Lana-Kern** (lana-ki.service v0.2.0) läuft auf carpuncle-cloud, -server und -vps, /health jeweils 200. Auf dem Laptop ist er deaktiviert; dort laufen das Charakter-Backend und die MCP-Bridge. LIVE_VERIFIED.
- **Eigenes Modell:** nur auf carpuncle-cloud (Qwen3-4B, CPU), deutsche Testantwort in 2 s. Keiner der vier Linux-Rechner hat eine GPU. LIVE_VERIFIED.
- **MCP-Bridge auf dem Laptop:** initialize und tools/list bestanden, 6 Werkzeuge, nur lokal erreichbar. Ein echter Auftrag über das Gateway wurde nicht ausgeführt.
- **ki_game:** V0.1 (apartment-01/Aria) ist nirgends installiert. carpu-world ist auf cloud, server und vps installiert, läuft aber nur auf carpuncle-server; es gehört laut Thomas zum Spiel. Nachtrag 08:50: Thomas hat entschieden, alle Spielentwürfe zusammenzulegen (übermittelt über den Projekt-Agenten).
- **Cloudflare:** 8 Worker, 1 D1-Datenbank. Gateway /health 200, /mcp ohne Token 401. Kein cloudflared-Prozess auf den Servern, cloudflared-Dienst auf dem Laptop aus.

## Was ist was

- **Carpuncle Cloud:** Gesamtprojekt und Betriebsbasis. Dauerhaft: carpuncle-pc (Skripte, ENV, GPU) und carpuncle-laptop (MCP-Host). Zusatzkapazität: carpuncle-cloud, -server, -vps. Client: carpuncle-pixel. Befristet: carpuncle-m365. Dazu Cloudflare, Microsoft 365, Google Cloud, Azure.
- **Lana KI:** geplante private Steuer- und Entwicklungs-KI mit eigenem Modell (llama.cpp, kein Ollama), Gedächtnis, Werkzeugen und MCP über gateway.lana-ki.de, ohne stillen bezahlten Fallback.
- **ki_game:** das Spiel darauf, später zur Finanzierung. Projektanweisungen: V0.1 apartment-01 mit Aria. Bauauftrag 29.11. (PROPOSAL): Gruppe mit bis zu zehn vom Nutzer angelegten Figuren auf carpu.eu (carpu-world).

## Geräte

Gerät | Rolle | Erreichbar | System | Ressourcen | Lana-Kern | Detail | Eigenes Modell | ki_game V0.1 | Nachweis
---|---|---|---|---|---|---|---|---|---
carpuncle-cloud | Zusatzkapazität · aktiver Lana-Knoten | SSH OK | Debian 13 · Kernel 6.12.117 · seit 11 Tagen an | 16 Kerne · 31 GB RAM (26 frei) · 744 GB frei · keine GPU | läuft | v0.2.0 · /health 200 | Qwen3-4B antwortet (CPU) | fehlt | LIVE_VERIFIED
carpuncle-server | Zusatzkapazität | SSH OK | Debian 13 · Kernel 6.12.113 · seit 5 Wochen an | 12 Kerne · 23 GB RAM (22 frei) · 559 GB frei · keine GPU | läuft | v0.2.0 · /health 200 | keins (nutzt carpuncle-cloud) | fehlt · carpu-world läuft (ki_game) | LIVE_VERIFIED
carpuncle-vps | Zusatzkapazität | SSH OK | Debian 13 · Kernel 6.12.113 · seit 6 Wochen an | 4 Kerne · 8 GB RAM (7 frei) · 177 GB frei · keine GPU | läuft | v0.2.0 · /health 200 | keins | fehlt | LIVE_VERIFIED
carpuncle-laptop | dauerhafte Basis · MCP-Host | SSH OK | Ubuntu 26.04.1 · Kernel 7.0.0-44 · seit 22 Std. an | 4 Kerne · 1,9 GB RAM (0,7 frei) · 77 GB frei · keine GPU | aus (lana-ki.service deaktiviert) | aktiv: lana-backend (Charakter-Backend, 2 Figuren), lana-mcp-http (MCP: initialize + tools/list OK, 6 Werkzeuge), lana-health, lana-slack, Rücktunnel zu cloud; Docker mit Vaultwarden; Caddy | keins aktiv (mistral-7b liegt als Datei da) | fehlt | LIVE_VERIFIED
carpuncle-pc | dauerhafte Basis · Skripte, ENV, GPU | Dateizugriff über Desktop-App | Windows (Gerätename Carpuncle-Pc) | RTX 4060 8 GB (berichtet 05.11.) | nicht vorgesehen | lana.exe und lana-mcp unter Tools vorhanden | Dateien da: llama-server b10107 Vulkan + Qwen3-8B (5,03 GB); Laufzeit nicht geprüft | Code-Vorarbeit als Dateien | LIVE_VERIFIED (Dateien) · NOT_RUN (Laufzeit)
carpuncle-m365 | befristetes Windows-Testgerät (bis ca. 20.12.) | nicht geprüft | Windows 365 Cloud-PC | — | nicht geprüft | 29.11.: Name nicht auflösbar (DNS-Fehler) | — | nicht geprüft | DOCUMENTED 29.11.
carpuncle-pixel | mobiler Client (kein Server) | nicht geprüft | Android 14 | — | nicht vorgesehen | 29.11.: SSH OK über Proxy | — | nicht vorgesehen | DOCUMENTED 29.11.

## Was ist wo installiert

Komponente | Bereich | cloud | server | vps | laptop | pc
---|---|---|---|---|---|---
Lana-Kern (lana-ki.service) | Lana KI | läuft · v0.2.0 | läuft · v0.2.0 | läuft · v0.2.0 | aus · deaktiviert | nicht vorgesehen
Lokales Modell (llama.cpp) | Lana KI | läuft · Qwen3-4B | fehlt | fehlt | aus · lana-llm deaktiviert | Dateien da · Laufzeit nicht geprüft
Orchestrator (lana-orchestrator) | Lana KI | läuft · /health 200 | aus · Ziel :7534 ohne Dienst | aus · Ziel :7534 ohne Dienst | aus · deaktiviert | —
MCP-Bridge (lana-mcp-http) | Lana KI | fehlt | fehlt | fehlt | läuft · nur lokal · 6 Werkzeuge | lana-mcp als Dateien
Charakter-Backend (lana-backend) | Lana KI | fehlt | fehlt | fehlt | läuft · LAN-weit offen · 2 Figuren | —
Chat-Prüfung (lana-chat-health) | Lana KI | fehlt | aktiv (Timer) | aktiv (Timer) | aktiv (Timer) | —
Selbstmeldung (lana-fleet-report) | Carpuncle Cloud | aktiv (Timer) | aktiv (Timer) | aktiv (Timer) | fehlt | —
Claude-Runner (lana-claude-runner) | Carpuncle Cloud | fehlt | läuft | läuft | fehlt | —
Cluster-Mesh (SSH-Weiterleitungen) | Carpuncle Cloud | läuft · 2 Dienste · Konflikt | Gegenstelle | Gegenstelle | läuft · Rücktunnel zu cloud · Konflikt | —
cloudflared | Carpuncle Cloud | Programm da · kein Prozess | Programm da · kein Prozess | Programm da · kein Prozess | Programm da · Dienst aus | —
ki_game V0.1 (apartment-01, Aria) | ki_game | fehlt | fehlt | fehlt | fehlt | Code-Vorarbeit als Dateien
carpu-world (carpu-world.service) | ki_game | installiert · deaktiviert (Port nur weitergeleitet) | läuft · seit 29.11. | installiert · deaktiviert (Port nur weitergeleitet) | fehlt (laut Protokoll entfernt) | —
Node / Wrangler / PowerShell 7 | Carpuncle Cloud | Node 20.19 · Wrangler fehlt · pwsh fehlt | Node 22.23 · Wrangler 4.155 · pwsh 7.7 | Node 22.23 · Wrangler 4.155 · pwsh 7.7 | Node 22.22 · Wrangler fehlt · pwsh fehlt | pwsh portabel da
Vaultwarden (Docker) | Carpuncle Cloud | fehlt | fehlt | fehlt | läuft · nur lokal · Konflikt | —

## Cloudflare und Endpunkte

Art | Name | Ergebnis | Stand
---|---|---|---
Endpunkt | gateway.lana-ki.de/health | HTTP 200 | 30.11. 06:04 UTC
Endpunkt | gateway.lana-ki.de/mcp (ohne Token) | HTTP 401 missing_token | 30.11. 06:04 UTC
Endpunkt | auth.lana-ki.de/health | HTTP 200 | 30.11. 06:04 UTC
Endpunkt | lana-ki.app | HTTP 200 | 30.11. 06:04 UTC
Endpunkt | carpu.eu | HTTP 200 · Seite „carpuncle-vps · Carpuncle Cloud“ | 30.11. 06:05 UTC
Worker | ai-gateway-proxy | vorhanden | geändert 29.11.2026
Worker | lana-ai-router | vorhanden | geändert 27.11.2026
Worker | lana-ki-mcp-proxy | vorhanden | geändert 27.11.2026
Worker | lana-ki-auth | vorhanden | geändert 27.11.2026
Worker | lana-memory | vorhanden | geändert 27.11.2026
Worker | lana-ki-landing | vorhanden | geändert 24.11.2026
Worker | lana-ki-chat | vorhanden | geändert 16.11.2026
Worker | embed-debugger | vorhanden | geändert 09.11.2026
D1-Datenbank | lana-memory | vorhanden · 237.568 Byte | angelegt 20.11.2026

## Befunde (nichts geändert)

- **B1 KONFLIKT – SSH-Weiterleitungen trotz Vorgabe „keine Tunnel“** (LIVE_VERIFIED): Auf carpuncle-cloud laufen lana-mesh-server und lana-mesh-vps (ssh -R/-L, Ports 18080–18090); der Laptop-Rückweg :22223 ist offen. Vorgabe vom 24.11.: keine Tunnel, auch keine SSH-Rücktunnel. Cloudflare-Tunnel: keiner (kein cloudflared-Prozess). Nächster Schritt: Entscheidung Thomas: zulassen oder Rückbau (Rückbau = Netzwerk, Einzelfreigabe)
- **B2 DRIFT – carpu-world gehört zu ki_game, fehlt im Master-State** (LIVE_VERIFIED · USER_SPECIFIED): Thomas: carpu-world gehört zum Spiel, nicht stoppen (übermittelt 30.11.). Live läuft carpu-world.service nur auf carpuncle-server (seit 29.11. 18:10, nur lokal Port 18080, Qwen3-4B über das Mesh). **Korrektur 30.11., 08:45:** Code (gleicher Hash) und Unit liegen auch auf cloud und vps, dort deaktiviert; Port 18080 antwortet dort nur über die Weiterleitung. Also installiert auf drei Servern, laufend nur auf carpuncle-server. Siehe Faktencheck-2026-11-30-Bauplan. Nächster Schritt: Eintrag im Master-State durch die Steuerzentrale (E15)
- **B3 LÜCKE – ki_game V0.1 auf keinem Server installiert** (LIVE_VERIFIED): Kein world.py, keine apartment-01-Welt, keine Spieldatenbank auf cloud/server/vps. Auf den Servern liegen nur Importkopien von Start-LanaVirtualWorld v0.1/v0.1.1. Code-Vorarbeit liegt auf dem PC unter scripts\agent-sync\inbox\…\virtual-world; Figurengedächtnis-Werkzeuge stecken laut Master (27.11.) im MCP-Worker. Nächster Schritt: Installation auf carpuncle-cloud mit Backup und Test planen (eigener Auftrag)
- **B4 DRIFT – Lana-Kern auf cloud weicht von server/vps ab** (LIVE_VERIFIED): main.py: server und vps identisch (128 Zeilen), cloud 132 Zeilen mit Sicherung vom 29.11. 19:00. Master F-LANA-CORE-FLEET-PORTIERT (27.11.) nennt wortgleiche Fassung. Alle drei melden v0.2.0. Nächster Schritt: Diff cloud gegen server lesen, dann portieren oder dokumentieren
- **B5 DRIFT – Orchestrator auf server/vps zeigt ins Leere** (LIVE_VERIFIED): lana-orchestrator ist dort deaktiviert und auf 127.0.0.1:7534 konfiguriert; auf diesem Port lauscht nichts. Auf carpuncle-cloud läuft er gegen Qwen3-4B (:8080). Nächster Schritt: Ziel-URL auf den Mesh-Port 18081 setzen oder aus lassen
- **B6 HINWEIS – Laptop geprüft: Basis läuft, wenig Arbeitsspeicher** (LIVE_VERIFIED): Leseprobe mit dem Schlüssel carpuncle_pc_to_laptop_20261104 erfolgreich. Der Host-Key passt zu carpuncle-laptop. Aktiv sind lana-backend, lana-mcp-http, lana-health, lana-slack und der Rücktunnel zu carpuncle-cloud. lana-ki.service, lana-llm und der Orchestrator sind deaktiviert. Der Laptop hat 1,9 GB RAM, davon waren 0,7 GB frei. Die Kopie des Master-States auf dem Laptop steht auf Revision 58, kanonisch ist 87. Nächster Schritt: Master-Kopie auf dem Laptop als veraltet kennzeichnen
- **B7 HINWEIS – Kein Server hat eine GPU** (LIVE_VERIFIED): nvidia-smi fehlt auf allen drei Servern. Das lokale Modell läuft nur auf CPU (Qwen3-4B, Testantwort in 2 s). GPU nur im PC (RTX 4060). Nächster Schritt: —
- **B8 HINWEIS – .venv und Altdatei in lana-ki-Ordnern** (LIVE_VERIFIED): lana-ki.service startet aus /home/carpu/lana-ki/.venv; R-NO-VENV gilt laut Text für das Projekt. Auf carpuncle-vps liegt eine Datei „C:Tempfdroid.apk“ im lana-ki-Ordner. Nächster Schritt: Geltungsbereich R-NO-VENV klären
- **B9 HINWEIS – active-node.json seit 27.11. nicht mehr aktualisiert** (LIVE_VERIFIED): lana-fleet-status.timer ist deaktiviert (ersetzt durch Selbstmeldung an den Arbiter-Worker). Die Datei zeigt den Stand 27.11. 17:33 UTC. Nächster Schritt: Als historisch kennzeichnen
- **B10 KONFLIKT – Modell läuft auf CPU, Vorgabe laut Projekt-Agent: keine CPU-Inferenz** (LIVE_VERIFIED (Betrieb) · UNVERIFIED (Vorgabe)): Qwen3-4B läuft auf carpuncle-cloud auf der CPU (llama.cpp, 12 Threads) und versorgt carpu-world und den Orchestrator. Keiner der Server hat eine GPU. Die Vorgabe „keine CPU-Inferenz“ stammt aus dem Bericht des Projekt-Agenten; in Master-State und Memory habe ich sie so nicht gefunden (dort: PC nur GPU, CPU/RAM-Last auf die Server). Nächster Schritt: Entscheidung Thomas: CPU-Modell dulden oder GPU-Weg
- **B11 KONFLIKT – Lana-Dateien auf dem PC gegen „PC nur GPU“** (LIVE_VERIFIED (Dateien) · NOT_RUN (Prozesse)): Unter Tools liegen lana.exe, lana-mcp, llama-server (Vulkan) und Qwen3-8B; unter scripts liegt Code-Vorarbeit für das Spiel. Belegt sind nur die Dateien. Ob davon auf dem PC etwas läuft, ist nicht geprüft; die Prozessliste von Windows ist aus meiner Linux-VM nicht lesbar. Nächster Schritt: Prozessliste auf dem PC lesen, nichts löschen
- **B12 HINWEIS – PC-Rücktunnel für ComfyUI im Protokoll, aktuell nicht aktiv** (LIVE_VERIFIED (nicht aktiv) · DOCUMENTED (Start)): Das Terminalprotokoll vom 29.11. zeigt einen Start von ssh -N -R 18188→8188 vom PC zu carpuncle-server. Am 30.11. um 06:02 UTC lauschte auf carpuncle-server kein Port 18188. Dazu kommt der bekannte BOM-Fehler beim Pipen von PowerShell nach bash („\ufeffset: command not found“). Nächster Schritt: —
- **B13 KONFLIKT – Welches Spiel ist V0.1: carpu-world oder apartment-01 mit Aria?** (CONFLICT): Die Projektanweisungen setzen V0.1 auf python-world, apartment-01, Aria. Der Bauauftrag vom 29.11. (Status PROPOSAL) und carpu-world beschreiben eine Gruppe von bis zu zehn Figuren auf carpu.eu, die nur der Nutzer anlegt. Der Projekt-Agent schreibt „das Spiel ist carpu-world, nicht Aria“. Beides steht nebeneinander; ich habe nichts aufgelöst. Nachtrag 30.11., 08:50: Thomas hat entschieden, alle Spielentwürfe zu einem zusammenzulegen und auszubauen (USER_SPECIFIED, übermittelt über den Projekt-Agenten); laut Bauplan startet V0.1 mit 0 Figuren, bis zu 10. Nächster Schritt: Eintrag durch die Steuerzentrale
- **B14 KONFLIKT – Vaultwarden läuft auf dem Laptop** (LIVE_VERIFIED): Im Docker läuft ein Vaultwarden-Container (gesund, nur lokal auf Port 8080). Caddy ist für laptop.lana-ki.de eingerichtet; der Name löste aus der Prüf-VM nicht auf (NEEDS_TEST, kann an der VM liegen). Laut Regel R-SECRETS-ENV-ONLY gehören Zugangsdaten nur nach env. Welcher Tresor maßgeblich ist, ist seit C-STORES offen. Nächster Schritt: Entscheidung Thomas: Vaultwarden als Tresor zulassen oder nicht. Nichts löschen
- **B15 HINWEIS – Charakter-Backend auf dem Laptop im ganzen LAN erreichbar** (LIVE_VERIFIED): lana-backend lauscht auf allen Schnittstellen (Port 8030) und meldet 2 Figuren. Die Firewall-Regeln konnte ich ohne root nicht lesen; am 26.11. war Port 8024 dokumentiert. Die MCP-Bridge lauscht dagegen nur lokal und hat initialize und tools/list bestanden (6 Werkzeuge). Nächster Schritt: Prüfen, ob die LAN-weite Bindung gewollt ist

## Weitergeleitete Einschätzungen des Projekt-Agenten (30.11., von Thomas nicht ausdrücklich bestätigt)

- Spiel: carpu-world laut Bauauftrag 29.11.; Aria/apartment-01 älterer Stand. Bestätigung durch Thomas offen.
- CPU-Modell: Qwen3-4B bleibt auf carpuncle-cloud, bis Thomas entscheidet.
- Rücktunnel: nicht abbauen, solange carpu-world daran hängt.
- Grok-Seiten „Gesamtplan Lana KI + ki_game“ und „KI-Freundinnen-Gruppe“: abgerufen, enthalten nur einen Rahmen ohne lesbaren Plan.

## Methode und Grenzen

- SSH als carpu aus der Linux-VM der Desktop-App auf Carpuncle-PC, strenge Host-Key-Prüfung gegen known_hosts.lana-mesh, BatchMode. Keine Werte aus env gelesen, lange Zeichenketten geschwärzt.
- Nicht geprüft: carpuncle-m365, carpuncle-pixel, Prozesse auf Carpuncle-PC, Firewall des Laptops (root nötig), ein MCP-Aufruf mit Token über das Gateway.
- „läuft“ heißt Dienst aktiv plus Gesundheitsabfrage; kein End-to-End-Nachweis eines echten Auftrags.

status=R0_DONE | changes_applied=false (nur Berichtsdateien) | dry_run=n/a | readback=Hash | secrets_printed=false
