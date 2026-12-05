# Faktencheck zum Bauplan vom 30.11.2026

Stand: 30.11.2026, 08:40–08:50 MEZ · nur lesend (R0) · Auftrag: LANA-20261130-FAKTENCHECK-BAUPLAN · Claude-Sitzung, nicht Steuerzentrale, kein Master-Write

Grundlage: der von Thomas weitergeleitete Text des Projekt-Agenten (30.11., 07:59) und eigene Live-Prüfungen. Den Bauplan selbst (Cursor-Canvas) und die Grok-Seite „Gesamtplan“ konnte ich nicht lesen: Der Canvas sperrt den Abruf, die Grok-Seite zeigt nur einen Rahmen. NOT READ.

## Entscheidungen von Thomas (USER_SPECIFIED, übermittelt über den Projekt-Agenten)

1. Alle Spielentwürfe werden zu einem Spiel zusammengelegt und ausgebaut.
2. Jeder Server bekommt sein eigenes Modell; sie werden zu einer gemeinsamen Lana gekoppelt.
3. Der Laptop macht nur Anmeldung, MCP und Vermittlung.
4. Die Oberfläche läuft auf Cloudflare; jeder Server bekommt eine eigene Domain und hostet Spiel und KI. Dazu eine Android- und eine Windows-App für die KI und eine App für das Spiel.

Eintrag im Master-State: offen, nur durch die Steuerzentrale (E15).

## Live-Werte, die den Bauplan betreffen (LIVE_VERIFIED 30.11., 08:40 MEZ)

| Rechner | Kerne | RAM gesamt | RAM frei | GPU | Modell heute |
|---|---|---|---|---|---|
| carpuncle-cloud | 16 | 32,1 GB | 26,7 GB | keine | Qwen3-4B Q4_K_M läuft (Datei 2,5 GB, Prozess 7,0 GB bei n_ctx 8192); Qwen3-8B Q4_K_M (5,0 GB) liegt zusätzlich da, läuft nicht |
| carpuncle-server | 12 | 24,0 GB | 22,7 GB | keine | keins |
| carpuncle-vps | 4 | 7,9 GB | 7,2 GB | keine | keins |
| carpuncle-laptop | 4 | 1,9 GB | 0,7 GB | keine | keins (mistral-7b nur als Datei) |

Kein Rechner hat Swap. Die Aussage im Bauplan, der RAM sei noch nicht gemessen, ist damit überholt.

Einordnung (Schätzung aus dem gemessenen Wert auf carpuncle-cloud, nicht getestet):

- carpuncle-server: Qwen3-4B im gleichen Aufbau (rund 7 GB) passt bei 22,7 GB frei.
- carpuncle-vps: Qwen3-4B im gleichen Aufbau bräuchte rund 7 GB bei 7,2 GB frei und ohne Swap. Das ist zu knapp. Das vorgeschlagene Qwen3-1.7B ist dort passender.
- carpuncle-laptop: kein Modell; passt zur Entscheidung „nur Anmeldung, MCP, Vermittlung“.
- Die Rechner addieren sich nicht: Jede Anfrage läuft auf genau einem Server. „Eine gemeinsame Lana“ entsteht über gemeinsames Gedächtnis und einen Router, nicht über verteilte Rechenleistung.

## carpu-world (LIVE_VERIFIED 30.11., 08:45 MEZ)

- Derselbe Code (gleicher Hash) liegt seit 29.11. 18:09/18:10 auf carpuncle-cloud, -server und -vps. Die systemd-Unit gibt es auf allen dreien; aktiviert und laufend ist sie nur auf carpuncle-server, auf cloud und vps ist sie deaktiviert.
- **Korrektur:** Heute früh habe ich geschrieben, carpu-world sei nur auf carpuncle-server. Richtig ist: installiert auf drei Servern, laufend nur auf carpuncle-server. Dass 127.0.0.1:18080 auf cloud und vps antwortet, kommt von der Weiterleitung zum server, nicht von einem eigenen Dienst.
- Aufbau: Python-Standardbibliothek, nur lokal auf Port 18080, eine SQLite-Datei. Tabellen für Figuren (Alter ≥ 18 wird von der Datenbank erzwungen), Nachrichten mit Volltextsuche und Medien. Höchstens 10 aktive Figuren. Modellaufruf über eine OpenAI-kompatible Adresse, Zeitlimit 180 Sekunden.
- Figuren in der Datenbank: 0 auf server und vps (auf cloud fehlt sqlite3 zum Zählen). Passt zu „startet mit 0 Figuren, bis zu 10“.

## Laptop gegen Entscheidung 3

Heute laufen auf carpuncle-laptop zusätzlich zu MCP: lana-backend (Charakter-Backend mit 2 Figuren, im ganzen LAN erreichbar), lana-slack, Vaultwarden in Docker und caddy. Ein Rückbau auf „nur Anmeldung, MCP, Vermittlung“ ist ein eigener Auftrag mit Sicherung und Freigabe. Nichts geändert.

## Domains

Dokumentiert am 23.11.: ein Cloudflare-Konto mit sechs Zonen (carpu.eu, carpuncle.de, carpuncle.eu, carpu.org, lana-ki.app, lana-ki.de). Live am 30.11.: carpu.eu zeigt die Seite „carpuncle-vps · Carpuncle Cloud“ und hängt damit schon am vps; auf lana-ki.de laufen gateway und auth.

Eine eigene Domain pro Server heißt: jeder Server bekommt einen öffentlichen HTTPS-Eingang (DNS-Eintrag über Cloudflare, Firewall nur für Cloudflare, davor Access). Das ist kein Tunnel, aber je Server eine R3-Änderung an DNS und Firewall.

Optionen (Vorschlag, Entscheidung Thomas):

| Server | A: Subdomains einer Zone | B: eigene Zone je Server |
|---|---|---|
| carpuncle-cloud | cloud.lana-ki.de | carpuncle.eu |
| carpuncle-server | server.lana-ki.de | carpuncle.de |
| carpuncle-vps | vps.lana-ki.de | carpu.org |

Option A hält Access-Regeln und Zertifikate in einer Zone. carpu.eu bleibt in beiden Optionen für das Spiel; dafür muss die heutige vps-Seite dort ersetzt werden (R3).

## Konflikte und offene Punkte

1. **CPU-Inferenz gegen „nur GPU“ (B10):** Kein Server hat eine GPU. Ein Modell pro Server heißt CPU. Freigabe nur durch Thomas.
2. **Windows-App gegen „auf dem PC liegt nichts“ und „nichts im Benutzerprofil“:** Ein Tauri-Installer legt Dateien unter Programme und AppData ab. Auch eine im Browser installierte Web-App (mein Prototyp vom 30.11.) legt Verknüpfung und Daten im Benutzerprofil ab. Denkbar ist eine portable Fassung unter C:\Carpuncle Cloud\Tools mit eigenem Datenordner (UNVERIFIED, vor dem Bau prüfen).
3. **Spielwelt und Gedächtnis bei Cloudflare:** Der Bauplan legt sie nach Cloudflare. Das Handbuch (Phase 4) sieht für V0.1 SQLite vor und D1 erst später; carpu-world nutzt heute SQLite auf dem server. CONFLICT, Entscheidung Thomas.
4. **Android-APK außerhalb von Google Play wegen Erwachseneninhalten:** Moderation und Jugendschutz (E16) sind offen. carpu-world prüft das Alter der Figuren, nicht das der Nutzer. Vor einer Veröffentlichung braucht es eine Altersprüfung für Nutzer.
5. **LANA_GAME_BLUEPRINT.md (Stand 05.07.2026):** gleiche Datei im OneDrive-Projektordner und in exports\lana-ki-final (gleicher Hash). Ideenquelle; technische Teile sind veraltet oder widersprechen geltenden Regeln: drei Cloudflare-Konten (heute eins dokumentiert), ENV in Cloudflare KV (widerspricht „Zugangsdaten nur in env“), alte Laptop-Adresse, Konfigurationen für Custom GPT und Codex. HISTORICAL.
6. **SharePoint-Projektordner:** nicht geöffnet. NOT READ.
7. **Mein Plan „Carpuncle-App“ (eine App, drei Bereiche):** durch Entscheidung 4 überholt (getrennte KI-App und Spiel-App). Der Prototyp-Code taugt als Ausgangspunkt für die gemeinsame Web-Codebasis.

## Nächster Schritt

Thomas beantwortet die drei offenen Fragen: CPU-Inferenz ja oder nein, Windows-App installiert oder portabel, Domain-Schema A oder B. Danach als erster Schreibschritt das Modell auf carpuncle-server (R2: DryRun, Sicherung, Freigabe, Readback mit echter deutscher Antwort), durch die zuständige Sitzung nach E15.

status=R0_DONE | changes_applied=false (nur Berichtsdateien) | dry_run=n/a | readback=Hash | secrets_printed=false
