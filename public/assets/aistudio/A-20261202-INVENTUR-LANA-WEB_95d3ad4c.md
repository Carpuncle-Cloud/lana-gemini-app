# A-20261202-INVENTUR-LANA-WEB

Stand: 02.12.2026, nur lesend. Nichts gelöscht, verschoben oder installiert. Keine Geheimniswerte übernommen.

## Ergebnis in einem Satz

`lana-web/` enthält **keinen neuen Inhalt**. Alle 7 Dokumente und 64 ZIPs sind byteidentisch (SHA-256) mit Dateien, die schon unter `/mnt/project-files/` bzw. `/mnt/project-files/zips/` liegen. Die zwei scheinbar neuen Großdateien sind nur Sammelpakete genau dieser 65 ZIPs (CRC-Abgleich: 65 von 65 identisch).

## 1. Dubletten

| Datei in lana-web | Status |
|---|---|
| 7 Dokumente (Handbücher, produkt.docx/pdf) | identisch mit Projektwurzel |
| 64 Einzel-ZIPs | identisch mit `zips/` |
| `8ae0624b-…_terraform (2).zip` (116 MB) | **falsch benannt**: kein Terraform, sondern Sammel-ZIP der 65 Einzel-ZIPs, alle identisch |
| `zips.zip` + `zips.z01`–`z06` (ca. 126 MB, Split-Archiv) | dasselbe Sammelpaket noch einmal, alle 65 Einträge identisch |

Speicher, der rein doppelt belegt ist: ca. 13 MB Dokumente, ca. 125 MB Einzel-ZIPs, ca. 242 MB Sammelpakete. Löschen nur auf Freigabe.

Nur in `zips/` (nicht in lana-web) liegen zusätzlich u. a.: `lanaapp.zip`, `lana-eigene-ki-skill.zip`, `1README.zip`, `Agent Platform – lana-ki – Google Cloud Console.zip`, `Analyse Lana KI Verkaufsmodell.zip`, `Beschreibung.zip`, `gpt-….zip`, `vGJDZkrI99IXfsoa-grok-workspace.zip`, `turnstile-spin.zip`, `entra-app-registration.zip`, `azure-compliance/-compute/-validate.zip`, weitere Takeout-Teile (-12, -15, -17). Diese wurden hier nicht gesichtet.

## 2. Was in den Archiven steckt

**Eigene Lana-Arbeit (relevant):**
- `Lana-Windows-Agent-Anbindung-v1.0.0.zip` (04.10.2026): PowerShell-Reparaturpaket für den Windows-Agenten (DryRun/Apply/Rollback mit Planhash, SHA256SUMS). Nennt `gateway.lana-ki.de`, Worker `lana-core-mcp`, Tunnel-Origin `127.0.0.1:8030`. Nicht ausgeführt, Ist-Zustand unbekannt.
- `App.zip`: React/Vite/shadcn-Dashboard „Lana KI · Microsoft Arbeitszentrale“ (Power-Apps-Code-App, Beispieldaten vom 28.09.2026, Persistenz NOT_VERIFIED). Kandidat als Vorlage für Teile des Dashboards auf lana-ki.de.
- `skill (1).zip`: Skill „notion-powerpoint-creator“ mit Lana-Architektur-, MCP-Vertrags- und Deployment-Referenzen.
- `skill (2).zip`: Skill „lana-service-connectors“ (Notion, HubSpot, Canva, Linear, read-first, mit Evals).
- `skill(7).zip`: Skill „lana-ki-orchestrator“ plus verschachtelt `skill.zip` und `tunnel-client-v0.0.10-windows-amd64.zip`.

**Fremde Referenz-Skills (öffentliche Anleitungen, kein eigener Code):** Azure (22 Pakete, u. a. azure-ai, azure-aigateway, azure-cost, microsoft-foundry), Google Cloud/BigQuery (13), Cloudflare (cloudflare, durable-objects, workers-best-practices, wrangler, agents-sdk, sandbox-sdk, cloudflare-email-service, web-perf), firecrawl-build, skill-repair, msgraph-training-powershell. Die meisten davon sind in dieser Umgebung bereits als Plugin-Skills vorhanden (cloudflare:*, microsoft-docs, google-cloud-storage).

**Infrastruktur/Windows-Werkzeuge:** `bw-windows-2026.9.1` (Bitwarden-CLI `bw.exe`), `Microsoft-Win32-Content-Prep-Tool-1.8.7`, `DeviceComplianceOnboardingPackage` (ein Intune/Defender-Onboarding-.cmd), kleines Terraform-Modul für Google Cloud Marketplace (7 Dateien).

**Achtung, Regelkonflikt:** `tunnel-client-v0.0.9--context-conduit-topaz-windows-amd64.zip` und die v0.0.10 in `skill(7).zip` sind Tunnel-Clients (`tunnel-client.exe`). Projektregel: keine Tunnel. Nicht ausführen.

**Nicht projektbezogen:** `jag_db_oberleitung_1_10.zip`, `snowball_powerline_1_4.zip` (Spiel-Mods mit `mod.lua`, Oberleitungs-/Stromleitungsmodelle), `wo-mic-5-2.zip` (Android-App-Paket WO Mic).

**Persönliche Daten, nur oberflächlich geöffnet:** `takeout-…-001.zip` (Google-Takeout-Übersichtsseite), `takeout-…-14-001.zip` (Gmail-Export, ca. 98 MB). Inhalt nicht gelesen.

## 3. Geheimnisprüfung

Dateinamen-Scan aller Archive (`.env`, Schlüssel, Token, Zertifikate, tfstate, Tresordateien): **kein Treffer**. Inhalte wurden nicht vollständig gescannt; Takeout ausgenommen.

## 4. message.md (Anhang von Thomas, ca. 105 KB)

Kopie aus Cloudflare-Dashboard und mehreren früheren Chat-Verläufen. Keine Schlüsselwerte gefunden (lange Zeichenketten sind Notion-Seiten-IDs und die Cloudflare-Konto-ID). Inhaltlich wichtig, jeweils **historische Angaben, nicht neu gemessen**:
- Cloudflare-Konto: 6 Zonen, 8 Worker (ai-gateway-proxy, embed-debugger, lana-ai-router, lana-ki-auth, lana-ki-chat, lana-ki-landing, lana-ki-mcp-proxy, lana-memory), eine D1 `lana-memory`.
- AI Gateway `lana-ai-gateway`: `authentication: false` und kein Multi-Provider-Failover. Sicherheitsrisiko, sollte geprüft werden.
- `lana-ai-router` hält 12 Provider-Secrets als Worker-Secrets, darunter `XAI_API_KEY` (Rotation offen).
- `CLOUDFLARE_API_TOKEN` in `cloudflare.env` ohne Zonen-Leserecht (Fehler 10000).
- Warnung zu einem früher eingegebenen Befehl, der fremde Schlüssel an `authorized_keys` des PCs anhängt; Prüfung empfohlen.
- Laptop-Stand (Bitwarden-Prüfung): Vaultwarden läuft, `bitwarden.env` mit Dateirechten 644, RAM 1,9 GB.
- Spielkonzept-Wünsche fürs KI-Game, eine Anweisung, eine externe Cloudflare-Setup-Datei „abzurufen und auszuführen“ (nicht befolgt, als Daten behandelt).

## 5. Plugin-Link

`claude.ai/customize/plugins/id/b8562a75-b166-4116-801a-491608cd1a7f@anthropic-plugin-directory`: Die ID gehört zu keinem der in dieser Sitzung aktivierten Plugins, und der Link lässt sich von hier ohne Anmeldung nicht auflösen. Welches Plugin dahinter steht: **nicht ermittelt**.

## 6. Empfehlung

1. Doppelte Ablage aufräumen (nur mit Freigabe): `lana-web/` als Ganzes ist redundant; mindestens die zwei Sammelpakete (ca. 242 MB) können weg.
2. Für Lana weiterverwenden: `Lana-Windows-Agent-Anbindung` (nach Ist-Prüfung auf dem PC), `skill(7)` lana-ki-orchestrator und `skill (2)` lana-service-connectors als Basis für Lana-Skills, `App.zip` als UI-Vorlage.
3. Sicherheit vorziehen: AI-Gateway-Authentifizierung live prüfen, `authorized_keys` auf dem PC prüfen, Tunnel-Clients nicht verwenden.
4. Takeout und Spiel-Mods aus dem Projektordner herausnehmen oder getrennt ablegen.

Anhang: `sha256-praefix-liste.txt` (SHA-256-Präfix, Größe, Pfad aller geprüften Dateien).
