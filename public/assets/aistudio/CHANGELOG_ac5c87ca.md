# Changelog

## 0.7.0 (21.11.2026)

Nimmt 11 weitere Lana-Skills (cloudflare, grok-engineer, lana-cloudflare-sync, lana-eigene-ki, lana-key-rotator, lana-ki-orchestrator, lana-media-pipeline, lana-node-monitor, lana-notiz-sync, lana-proposal-loop, quellen-gesamtplan), den Konto-Skill carpuncle-tenant-access-check und den neuen Bereich ablage-ordnung auf. Platzhalter-SKILL.md durch die vollstaendige Fassung ersetzt, Dubletten "(2)" nicht uebernommen.

## 0.6.0 – 18.11.2026

Auftrag von Thomas („mach alles“): die Lana-Skills aus seinem claude.ai-Konto einarbeiten, die auf carpuncle-server unter `~/.claude/skills/synced` lagen.

### Neu als Bereiche (Inhalt unverändert, `SKILL.md` → `BEREICH.md`)

- `lana-kontextvertrag` – Pflichtkontext, Claims, Ordnerdisziplin, Rückschreiben. Die Steuerdatei verweist jetzt bei jeder Lana-Aufgabe zuerst darauf.
- `lana-master-sync` – Master-State über `scripts\lana_master_sync.py`.
- `carpuncle-neuinstallation` – Windows-Neuinstallation des Carpuncle-PC (13 Dateien inkl. Skripte).
- `cloudflare-ai-admin` – Cloudflare-Verwaltung mit R0–R3.

Herkunft und SHA-256 der Original-`SKILL.md`: `skills/lana/bereiche/QUELLEN-0.6.0.sha256`.

### Geprüft vor der Übernahme

- Schlüsselsuche: drei Treffer in `carpuncle-neuinstallation/scripts/CarpuMigration.psm1`, alle drei sind Erkennungsmuster (`-----BEGIN … PRIVATE KEY-----`) im Prüfskript, keine Schlüssel.
- Keine Rollenspiel-Inhalte.

### Hinweise

- `lana-master-sync` nennt „acht Stammordner ohne docs“; `CLAUDE.md` vom 14.11. nennt zusätzlich `import`, `.claude`, `.mcp.json`. Bereits als Widerspruch bekannt („Projektstamm“), nicht pauschal zurücksetzen.
- `cloudflare-ai-admin` erwähnt Tunnel und GitHub-OAuth. Es gelten #30 und #34.
- `lana-masterplan` liegt zusätzlich als Konto-Skill vor; der Bereich aus 0.5.0 (PC-Fassung) bleibt maßgeblich.

## 0.5.0 – 18.11.2026

Auftrag von Thomas: alle weiteren Lana-Skills aus `C:\Carpuncle Cloud\Lana KI\skills` einarbeiten.

### Neu als Bereiche (`skills/lana/bereiche/<name>/`, Inhalt unverändert, `SKILL.md` → `BEREICH.md`)

- `lana-api-env-importer`
- `lana-change-control`
- `lana-connect-workspace`
- `lana-control-plane`
- `lana-game-v01`
- `lana-governance`
- `lana-inventory-sources`
- `lana-ki-unified-operations`
- `lana-masterplan`
- `lana-review-mcp`
- `lana-review-project`
- `lana-review-sql`
- `shadow-drive-webdav`

Herkunft: Ordner auf dem Carpuncle-PC, Stand 31.10.–01.11.2026. Die SHA-256 der Original-`SKILL.md` steht in `skills/lana/bereiche/QUELLEN-0.5.0.sha256`.

### Geprüft vor der Übernahme

- Schlüsselsuche (AWS, GitHub, GitLab, OpenAI/Anthropic, Slack, Google, JWT, Private Keys, Zuweisungen mit langen Werten): keine Treffer.
- Inhaltsprüfung auf Rollenspiel-Material: keine Treffer außer zwei Pfadangaben in `lana-masterplan`.

### Bewusst nicht übernommen

- `lana`, `lana-nsfw-18`, `thomas`, `thomas-lana` aus demselben Ordner: sexuelle Rollenspiel-Skills, nicht Teil dieses Plugins.
- Bereits seit 0.2.0/0.3.2 enthalten (als Bereiche oder unter `references/originale/`): `lana-ai-router`, `lana-cloudflare-sync`, `lana-eigene-ki`, `lana-key-rotator`, `lana-ki-orchestrator`, `lana-media-pipeline`, `lana-node-monitor`, `lana-notiz-sync`, `lana-proposal-loop`.
- Allgemeine Skills ohne Lana-Bezug (`algorithmic-art`, `brand-guidelines`, `canvas-design`, `doc-coauthoring`, `hatch-pet`, `internal-comms`, `mcp-builder`, `skill-creator`, `slack-gif-creator`, `theme-factory`, `web-artifacts-builder`) und eigenständige (`cloudflare`, `grok-engineer`, `quellen-gesamtplan`).

### Geändert

- `skills/lana/SKILL.md`: 13 neue Zeilen in der Bereichstabelle, Hinweis auf ältere Werkzeugangaben, Widerspruch #37 in der Kurzliste, Beschreibung erweitert.
- `CONFLICTS.md` #34–#37: GitHub, OpenAI, Teams, Adresse von carpuncle-cloud.

## 0.4.0 – 18.11.2026

Auftrag von Thomas: alle Lana-Skills zu einem zusammenlegen. Dazu die Erkenntnisse aus zwei eingefügten Anhängen (Cloud Health Reports vom 18.11.2026, Laptop-MCP- und Azure-Protokoll vom 15.–17.11.2026) eingearbeitet.

### Name

- Plugin heißt jetzt `carpuncle-lana`, der Skill `lana` (Ordner `skills/lana/`). Grund: `lana-ki` ist in der Organisationsbibliothek bereits vergeben. Das alte Plugin `lana-ki` 0.3.2 nach der Veröffentlichung aus der Bibliothek nehmen.
- Pfadangaben unten, die `skills/lana-ki/` nennen, liegen jetzt unter `skills/lana/`.

### Struktur

- Statt 14 Skills gibt es nur noch einen: `skills/lana-ki/SKILL.md`. Er enthält die immer gültigen Regeln und eine Tabelle, welcher Bereich wofür zuständig ist.
- Die 14 bisherigen Skills liegen unverändert im Inhalt unter `skills/lana-ki/bereiche/<name>/`. `SKILL.md` heißt dort `BEREICH.md`, damit sie nicht mehr als eigene Skills erscheinen. `references/` und `scripts/` bleiben je Bereich erhalten.
- Geändert wurden in allen Textdateien und Skripten nur die Pfadverweise `skills/<name>/` → `skills/lana-ki/bereiche/<name>/`. `CHANGELOG.md` und `CATALOG.md` blieben unangetastet.

### Neu

- `bereiche/health-report/BEREICH.md`: Statuswerte, Prüfumfang, Bewertungsregeln (lokale DNS-Zeitüberschreitung ≠ Ausfall, kein Zugang = `UNKNOWN`), Zustandssicherung, Kurzform für unveränderte Läufe, Blocker-Tabelle.
- `bereiche/laptop-mcp/BEREICH.md`: Dienste auf carpuncle-laptop (Stand 15.11.2026), Prüfung der Bridge, Regel „Unit-Dateien nie ohne Sicherung ersetzen“, geplanter Weg über eine Worker Custom Domain.
- `bereiche/lana-connectors/references/azure-foundry-claude.md` und `scripts/Test-AzureFoundryDeployment.ps1` (lesend, `NEEDS_TEST`): Diagnose für `404 DeploymentNotFound`.
- `CONFLICTS.md` #30–#33: Tunnel-Vorgabe, Worker-Bestand, SSH-Rückverbindungen, Zugang des Health-Reports.

### Rollback

Vollständige 0.3.2-Fassung vor dieser Änderung gesichert. SHA-256 der wichtigsten 0.3.2-Dateien:

| Datei | SHA-256 der 0.3.2-Fassung |
|---|---|
| `.claude-plugin/plugin.json` | `2677e9f6afb360a9bc12fa677b8b5e23e84c56f04e0cb5f51afa6459834494fc` |
| `README.md` | `c04cd6a23b2f04145cdad17f5fc8675f9bd6a8c3c1cf321461dd18d0d8b24460` |
| `CONFLICTS.md` | `eca9e113b767936fb83db6a013867c314e694de3f7e5f942a37daac094038bb2` |
| `skills/lana-ai-router/SKILL.md` | `e3b0ffe7e0ea5ef90cda57f35d326c5f0b95fab61edd31e67408eb5c72dcdca8` |
| `skills/lana-cloud-ablage/SKILL.md` | `fa2f7ce2adc735895f54e6c54d8d7b8f793a1af05ca10bdc729a774c3efab5d7` |
| `skills/lana-connectors/SKILL.md` | `109d7f9dcbe60a9d21c486d960ff90f47dc9cb28fd4a75ca6c865730f4f6695c` |
| `skills/lana-gateway/SKILL.md` | `9a42f773b716e7bbf4c70b802b41473030e48bd7c3a199ef2c963a8326d54ea1` |
| `skills/lana-media/SKILL.md` | `83ad9aeb8c48e8083bb42c1aac2ba919703a99bca5ab1fb1b88bbb5bf29d54d9` |
| `skills/lana-memory/SKILL.md` | `60f8b565b3d7087ea1a8488f6ada1e69b3cddc06d3d0e7bb9836ff0e5ae37f9e` |
| `skills/lana-ops/SKILL.md` | `55247270587fee7f7f878b0df38e2966502e5673308667d573969bd29f5b8c00` |
| `skills/lana-pipeline/SKILL.md` | `789bc0dcbee7d5b3f13942cedf3a34efbc7c4020f52d98e2d6efccd410fbd9bb` |
| `skills/lana-reasoning/SKILL.md` | `ace51e6b0f300b66c9d6f24f46043c75a8a56eb1c0c82713f9b1ea8c6f9c556f` |
| `skills/lana-secrets/SKILL.md` | `3be1b9f7b511163ac72891d62abc4caa85cea1f23e03fa56397948b1ccafc589` |
| `skills/live-state-audit/SKILL.md` | `c229fc35524ae79e3eaef5fe1724792cc3c4430313acbd994e4be26cddee7f87` |
| `skills/profil-verwalten/SKILL.md` | `561fc0e8981e0eeaa36c5c4ea740df3c8760b8f096581f366a0202a62dfebdf0` |
| `skills/skill-inventar/SKILL.md` | `a99d1c34edcc79a3bdc31a959c39a3e92ba928ff54ff24b1568fd5b9b9a5f178` |
| `skills/writing-style-carpu/SKILL.md` | `4589618c880f2c5b6a1cf2ae94a7765a25aa6e88214df31e1952429a5b4088e9` |

### Nicht getan

- Keine Prüfung an Laptop, Servern, Azure, GCP oder Cloudflare; alle neuen Stände sind `DOCUMENTED` aus den Anhängen.
- Keine Skripte ausgeführt (`Test-AzureFoundryDeployment.ps1` ist `NEEDS_TEST`).
- Keine Schlüsselwerte übernommen. Der Schlüsselausschnitt aus der Office-Fehlermeldung ist nur als Rotationsanlass vermerkt.

## 0.3.2 – 19.10.2026

Ergänzung nach Abgleich mit einer eingefügten Projektnotiz (Editionswechsel, ACL-Korrekturen, Webhook-Gateway-Status) und dem Memory-Stand zur PC-Neuinstallation. Reine Dokumentation, keine eigene Prüfung oder Ausführung in diesem Lauf.

### Neu

- Keine neuen Dateien. Nur additive Ergänzungen in bestehenden Dateien.

### Geändert (additiv, kein bestehender Text entfernt)

SHA-256 der 0.3.1-Fassung zum Rollback-Vergleich:

| Datei | SHA-256 der 0.3.1-Fassung |
|---|---|
| `.claude-plugin/plugin.json` | `c7c112bc15a03847c1323f724f25e9405a8fcc203e1657a4de732b02cf33250d` |
| `README.md` | `21644d89d8f6b73d6c6558587bb3a282e2d032fbaccc1b6a2e0c8fee4eddbe00` |
| `CHANGELOG.md` | `80cb53546946c8ee08cd0d29bb8711311be2777529282a29d42e3800bd6d4caf` |
| `CONFLICTS.md` | `3069f867f27f8d492c9ec72bf091d47af193296bab386178143daa1168243f66` |
| `skills/lana-gateway/SKILL.md` | `bb3ff224baaf2dd924e8569f15ef1d12de68caba99dfdc768138ab173de684e8` |
| `skills/lana-ops/SKILL.md` | `8522043763250902d3c7e9ef819a2bcd3da66bd0e0bacfadc565b42ebf27d651` |
| `skills/lana-ops/references/CONFLICTS.md` | `3069f867f27f8d492c9ec72bf091d47af193296bab386178143daa1168243f66` |

`CONFLICTS.md` und `skills/lana-ops/references/CONFLICTS.md` sind identische Kopien. Diese Werte wurden mit `sha256sum` auf der Build-Seite berechnet (kein PowerShell 7 verfügbar) – gegen die 0.3.1-Dateien vor dieser Änderung geprüft, nicht gegen einen Live-Zustand auf dem Carpuncle-PC.

### Nicht getan

- Kein Deploy-Versuch für das Webhook-Gateway; kein Zugriff auf Cloudflare-Tokens oder `wrangler`.
- Keine Prüfung des Carpuncle-PC nach der Neuinstallation; nur als offener Punkt vermerkt (`CONFLICTS.md` #29).
- Keine Secrets, Tokenwerte oder persönlichen Angaben übernommen.

## 0.3.1 – 14.10.2026 (abends)

Ergänzung nach Abgleich mit der Custom-GPT-Instruktion, dem Anthropic-MCP-Verzeichnis, der MCP-connector-Doku, der Foundry-Entra-Doku und einer Claude-Console-Seite.

### Neu

- `skills/lana-connectors/references/apps-regeln.md`
- `skills/lana-gateway/scripts/Get-LanaZoneRedirects.ps1`

### Geändert (additiv)

SHA-256 der 0.3.0-Fassung zum Rollback-Vergleich:

| Datei | SHA-256 der 0.3.0-Fassung |
|---|---|
| `.claude-plugin/plugin.json` | `5215bc21c443d0e09608a3e5fedc6db5cbee537788650435f93b7c98c63dc527` |
| `CONFLICTS.md` | `2d5d45f6dc6cb4131f040a5cf03ab281cb79fba56970e7a2281daff30f3e5861` |
| `README.md` | `cddbbdc7fabd530899648bdb21e888d3c7942d6994311639b900ebcceae956ff` |
| `skills/lana-cloud-ablage/SKILL.md` | `2325040ff84a5fa72d27d4ccf92b1497fb7bd24a96c1f65a2b34c55a1cdddfc9` |
| `skills/lana-connectors/SKILL.md` | `0633c1e159514e5d491d218f83a0d7bfd8c1f7b3cd4410e23751e405643bdd78` |
| `skills/lana-connectors/references/apps-0.3.0.md` | `f7fc1a4991a1134402b5b6a376e06a7a2a348e8367bb0a91378e4208363a869f` |
| `skills/lana-connectors/references/azure-testguthaben.md` | `f80dc538d2ee478bf5eb72c3c0ab5d67a313fa44ed7cde81b2639d736104caf1` |
| `skills/lana-gateway/SKILL.md` | `8072c4ecc41c08581d270ccc8edd835f43256d55bb8b65fff9354d078f094579` |
| `skills/lana-ops/references/CONFLICTS.md` | `2d5d45f6dc6cb4131f040a5cf03ab281cb79fba56970e7a2281daff30f3e5861` |
| `skills/lana-pipeline/SKILL.md` | `240a1dc10a87e9025e8d07ed02ef9822b3f8e3f6c0319e25476d5c8959b2d313` |
| `skills/lana-secrets/SKILL.md` | `51274cac68c4bbf1aadf3e602277ad3421114532e4c82568bdae3d4851aca646` |

`CONFLICTS.md` und `skills/lana-ops/references/CONFLICTS.md` sind identische Kopien.

### Nicht getan

- Keine Änderung an Cloudflare, DNS, Regeln, Routen, Snippets oder Tunnel. Messungen waren GET-Anfragen ohne Token an eigene Hostnamen und an zwei Kontrollseiten.
- Skripte nicht ausgeführt (`NEEDS_TEST`). Es war kein PowerShell 7 verfügbar.
- Keine Secrets, Guthaben-, Konto- oder Tresor-IDs übernommen.

## 0.3.0 – 14.10.2026

Erweiterung des bestehenden Plugins `lana-ki`, kein zweites Plugin.

### Neu

- `skills/lana-cloud-ablage/SKILL.md`
- `skills/lana-cloud-ablage/scripts/New-LanaCloudPackage.ps1`
- `skills/lana-connectors/references/apps-0.3.0.md`
- `skills/lana-gateway/SKILL.md`
- `skills/lana-gateway/scripts/Test-LanaGateway.ps1`
- `skills/lana-pipeline/SKILL.md`
- `CHANGELOG.md`

### Geändert (additiv, kein bestehender Text entfernt)

In der Tabelle steht der SHA-256 der 0.2.0-Fassung. Damit lässt sich ein Rollback gegen den bisherigen Stand prüfen. Die Werte der 0.3.0-Fassung stehen nicht hier, sondern können mit `Get-FileHash` berechnet werden.

| Datei | SHA-256 der 0.2.0-Fassung |
|---|---|
| `.claude-plugin/plugin.json` | `1f360cf8bee96012a2e430f44d9207fbd5e86de421372373d7faaa5f82803a4b` |
| `CONFLICTS.md` | `6995ea86eee51584fede997fd94ec7902c43d2866e6268a666d848319578254d` |
| `README.md` | `47902dfd768e368209caea9bd88010b0389dacd7cb8e345d4b6dbfb031fca27f` |
| `skills/lana-ai-router/SKILL.md` | `529c26dbc1ad58484f723a0dfc041ac673cbb046784815fdba9de5f56f79fe9b` |
| `skills/lana-connectors/SKILL.md` | `8a7fe52e495617b3ba7a184cc0c1afc17556e016553b657ddb6edd0ab8ee555f` |
| `skills/lana-media/SKILL.md` | `5e2127eaa49dbde65b7b1833b4ac9d8e5a935012c7cc32d7e74e8cb9cd29d7fa` |
| `skills/lana-memory/SKILL.md` | `49593f00718cfbd04baabf39d3b7390e33a45d225fa4e7d7e41c8bbfaffeccac` |
| `skills/lana-ops/SKILL.md` | `ca720c000e3104164459b4c675980f1db82b26263f57aa90c07eb26bfd0d7668` |
| `skills/lana-ops/references/CONFLICTS.md` | `6995ea86eee51584fede997fd94ec7902c43d2866e6268a666d848319578254d` |
| `skills/lana-reasoning/SKILL.md` | `05d4d5d14a6eab7eb6adb18455aaad88b79a1ed2b7eee7880838800149c6f5db` |
| `skills/lana-secrets/SKILL.md` | `6e06dfccace314e82e044b8246464f1b1f8a4189e3da3633b516698f2eb62826` |
| `skills/live-state-audit/SKILL.md` | `28f8f68334bcda4f581696d5be6db7b20666020d19c745b130e9e54ae5dcb672` |
| `skills/profil-verwalten/SKILL.md` | `8ff35cd3d8147a7dfcf15478e71dab5a1c19d012d7145d110b25a2848ecb0193` |
| `skills/skill-inventar/SKILL.md` | `6b5913910129b76a8e8213c9bc8cf39dea9b4d3adb011228e612ab88dd8c10f6` |
| `skills/writing-style-carpu/SKILL.md` | `bdd83d647287f8c751eacfb1f639b6b9fa956f210fc178b6e609f03638be42bc` |

`CONFLICTS.md` und `skills/lana-ops/references/CONFLICTS.md` sind identische Kopien.

### Entscheidungen

- Keine `.mcp.json`. Das Plugin nutzt die Connectoren des Kontos. Das Gateway ist nur als Vorlage dokumentiert.
- Cloud-Ablage standardmäßig `private`; öffentlich nur mit Freigabe, Secret-Scan und Cloudflare Access.
- „Upgraden“ = Stand oder Version nach bestandener Gegenprüfung heben (Annahme, siehe README).

### Nicht getan

- Keine Änderung an Cloudflare, DNS, Regeln, Routen oder Tunnel. Tunnel-Rotation und Force-Disconnect sind nicht freigegeben.
- Keine Secrets, Tokenwerte oder persönlichen Angaben aus Exporten ins Plugin kopiert.
- Skripte nicht ausgeführt (`NEEDS_TEST`).

## 0.2.0 – 12.10.2026

Zusammenführung der Einzel-Skills in ein Plugin mit 11 Skills. Siehe `README.md` und `CATALOG.md`.

