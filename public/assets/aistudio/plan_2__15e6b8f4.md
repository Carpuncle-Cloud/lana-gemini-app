Gesamtplan Lana KI + ki_game
Bauplan nach deinen Entscheidungen vom 30.11.2026: drei Server mit je eigenem Modell, gekoppelt zu einer Lana, Oberfläche auf Cloudflare, Apps für Android und Windows, ein zusammengelegtes Spiel V0.1. Phasen R1–R6, keine Secrets, keine IPs.
On this page
Ergebnis
Zielbild
Geräte und Domains
Modelle und Kopplung
Apps
Spiel V0.1 und R6
Spielzustand und Netz
Phasenplan R1–R6
Bestand laut R0
UNGEKLÄRT
Externe GPU-Quellen (Archiv)
Nachweise
Ergebnis
Empfehlung
Eine Web-Codebasis für zwei Apps (Lana auf lana-ki.de, Spiel auf carpu.eu), gehostet auf Cloudflare Pages, auf Android als Tauri-2-APK, auf Windows einfach im Edge-Browser ohne Installation. Drei Server mit je einem llama.cpp-Modell der Qwen3-Familie, ein Router-Worker auf Cloudflare koppelt sie per Health-Check und Failover zu einer Lana. Zielbild: Spielzustand pro Welt in einem Durable Object, dauerhaft in D1 und R2; für V0.1 lautet die Empfehlung carpu-world mit SQLite auf carpuncle-server (UNGEKLÄRT, bis du entscheidest). Keine Cloudflare Tunnel (Entscheidung Thomas 13.11.): je Server ein öffentlicher HTTPS-Eingang auf eigener Domain, über Cloudflare geproxt, Firewall nur für Cloudflare-Adressbereiche, davor Access bzw. Service-Token für den Router. Erster Schritt: R1, die lesende Prüfung von carpu-world.
1
Apps · USER_SPECIFIED
Android und Windows für Lana, eine App fürs Spiel. Eine Codebasis; Android als Tauri-2-APK, Windows im Edge-Browser ohne Installation; Verteilung außerhalb der Stores.
2
Spiel V0.1 · USER_SPECIFIED
Ideen aller alten Entwürfe zusammengelegt: 37 in V0.1, 16 in R6, 6 später. 0 Seed-Figuren, bis 10, fiktiv, 18+.
3
Modelle · USER_SPECIFIED
Jeder Server ein eigenes Modell, gekoppelt als eins. Laptop ohne Rechenlast. PC-GPU optional.
4
Hosting · USER_SPECIFIED
Cloudflare für UI, Edge, Auth, Routing. Jeder Server eine Domain, jeder Server Spiel- und KI-Host.
5
Kein Cloudflare Tunnel · Entscheidung Thomas 13.11. (DOCUMENTED)
Je Server ein öffentlicher HTTPS-Eingang auf eigener Domain, Proxy-DNS über Cloudflare, Firewall nur für Cloudflare-Adressbereiche, davor Cloudflare Access bzw. Service-Token für den Router-Worker. Cloudflare Tunnel ist verworfen (Gesamtabgleich 20.11., Abschnitt 6; Skill lana-sync).
6
CPU-Inferenz · Entscheidung Agent 30.11. (von Thomas delegiert)
Als Übergang auf cloud, server und vps freigegeben, weil „jeder Server ein eigenes Modell“ sie voraussetzt. PC-GPU bleibt bevorzugt, wenn der PC an ist.
7
Windows-App · Entscheidung Agent 30.11. (von Thomas delegiert)
Keine Installation auf dem PC, auch keine PWA-Installation, weil sie Dateien im Benutzerprofil ablegt. carpu.eu und lana-ki.de werden normal in Edge geöffnet. Eine portable Fassung kommt nur falls nötig, später, nach Prüfung und nur im erlaubten Projektstamm.
8
Domains · Entscheidung Agent 30.11. (von Thomas delegiert)
Aus den 6 vorhandenen Zonen: je Server eine eigene Zone, Apps auf carpu.eu und lana-ki.de. Tabelle unter Geräte und Domains.
Zielbild
T
Thomas
Android-APK, Edge unter
Windows
Cloudflare Pages
lana-ki.de (Lana), carpu.eu (Spiel)
Auth am Edge
auth.lana-ki.de, 18+-Gate
lana-router Worker
Durable Object pro Welt
Director-Tick, Single Writer
D1 + R2 + Vectorize
Figuren, Gedächtnis, Archiv
carpuncle-cloud
llama-server + Spiel-Runtime
carpuncle-server
llama-server + carpu-world
carpuncle-vps
llama-server + Spiel-Runtime
carpuncle-pc RTX 4060
optional, nur wenn an und frei
carpuncle-laptop
HTTPS
Generieren
HTTPS + Access
HTTPS + Access
HTTPS + Access
nur wenn online
MCP-Werkzeuge
flowchart TB
U["Thomas: Android-APK / Edge unter Windows (keine Installation)"] --> P["Cloudflare Pages: lana-ki.de (Lana) | carpu.eu (Spiel)"]
P --> A["Auth am Edge: auth.lana-ki.de + 18+-Gate"]
A --> DO["Durable Object pro Spielwelt (Director-Tick, Single Writer)"]
DO --> D1[("D1: Figuren, Beziehungen, Wissen, Spielstand")]
DO --> R2[("R2: Roh-Chats, Snapshots")]
DO --> VZ[("Vectorize: Embeddings, lokal erzeugt")]
DO --> R{"lana-router Worker: Health, Gewichte, Failover"}
R -- "HTTPS (Proxy + Access)" --> C["carpuncle-cloud: llama-server Qwen3-8B (Rückfall 4B) + Spiel-Runtime"]
R -- "HTTPS (Proxy + Access)" --> S["carpuncle-server: llama-server + carpu-world.service"]
R -- "HTTPS (Proxy + Access)" --> V["carpuncle-vps: llama-server klein + Embeddings"]
R -. "nur wenn PC an und VRAM frei" .-> G["carpuncle-pc: RTX 4060 llama-server (optional)"]
L["carpuncle-laptop: MCP-Knoten, 0 Rechenlast"] -. "Werkzeuge über gateway.lana-ki.de" .-> R
MS[("lana-master-state.json, Projektgedächtnis")] -. "getrennt, kein Zugriff aus dem Spiel" .- DO
Copy
Im Zielbild halten die Server keinen eigenen Spielzustand mehr, sie rechnen nur. Fällt einer aus, übernimmt der nächste, weil Welt und Gedächtnis am Edge liegen. Für V0.1 gilt die Speicher-Empfehlung unter Spiel V0.1.
Geräte und Domains

| Gerät            | Rolle                      | Komponenten                                                                                                       | Domain (Vorschlag)                                                                                                        |
| ---------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Cloudflare Edge  | UI, Auth, Routing, Zustand | Pages (2 Apps), lana-ki-auth, lana-router, Durable Objects, D1, R2, Vectorize, 8 bestehende Worker                | carpu.eu (Spiel), lana-ki.de (Lana), api.lana-ki.de (Router, neu), auth.lana-ki.de, gateway.lana-ki.de, memory.lana-ki.de |
| carpuncle-cloud  | KI-Host + Spiel-Host       | lana-ki.service, llama-server, Spiel-Runtime, HTTPS-Eingang mit Firewall nur für Cloudflare                       | Zone carpuncle.de: cloud.carpuncle.de (Name existiert, wird geproxter HTTPS-Eingang)                                      |
| carpuncle-server | KI-Host + Spiel-Host       | lana-ki.service, llama-server, carpu-world.service (bleibt laufen), HTTPS-Eingang mit Firewall nur für Cloudflare | Zone carpuncle.eu: server.carpuncle.eu (neu)                                                                              |
| carpuncle-vps    | KI-Host + Spiel-Host       | lana-ki.service, llama-server, Embedding-Server, HTTPS-Eingang mit Firewall nur für Cloudflare                    | Zone carpu.org: vps.carpu.org (neu)                                                                                       |
| carpuncle-laptop | MCP, Vermittlung           | lana-mcp-http (6 Tools); kein Modell, kein Spielzustand                                                           | hinter gateway.lana-ki.de                                                                                                 |
| carpuncle-pc     | nur GPU, optional          | llama-server auf der RTX 4060 im Projektstamm; Windows nur Edge-Browser, keine Installation                       | keine eigene; Anbindung ohne Tunnel UNGEKLÄRT                                                                             |
| Reserve          | –                          | –                                                                                                                 | lana-ki.app (Mail, Verifizierungen; laut R0 zusätzlich Web-Bindung mit HTTP 200, vor jeder Änderung klären)               |

Entscheidung Agent 30.11. (von Thomas delegiert), nur aus vorhandenen Zonen. Neue Hostnamen entstehen erst in R3 mit Freigabe.
Jede Server-Domain ist ein über Cloudflare geproxter HTTPS-Eingang mit demselben Dienstumfang; die Server-Firewall lässt nur Cloudflare-Adressbereiche zu, davor liegt Cloudflare Access bzw. ein Service-Token für den Router-Worker. Öffentlich erreichbar sind nur carpu.eu und lana-ki.de. Bestehende ungeproxte A-Einträge für die Server (z. B. carpuncle-.carpu.eu, cloud/server/vps.lana-ki.de, cloud/server/vps.carpuncle.de, host.) veröffentlichen Server-Adressen; sie bleiben bis zur Abnahme R3 und werden danach nur mit Freigabe entfernt.
Alternative A (Vorschlag Claude): cloud.lana-ki.de, server.lana-ki.de und vps.lana-ki.de in einer Zone, einfacher für Access und Zertifikate; die Namen existieren schon. Gewählt bleibt je Server eine eigene Zone, weil du je Server eine eigene Domain wolltest.
Modelle und Kopplung

| Gerät                   | Hardware                                         | Modell                                                                                        | Rolle im Verbund                                                          | Status         |
| ----------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | -------------- |
| carpuncle-cloud         | 16 Kerne, 32,1 GB RAM, 26,7 GB frei              | Qwen3-8B Q4_K_M (Datei liegt bereit), Rückfall Qwen3-4B Q4_K_M (läuft, 7,0 GB bei n_ctx 8192) | Hauptsprecher, Lana-Antworten                                             | DOCUMENTED     |
| carpuncle-server        | 12 Kerne, 24,0 GB RAM, 22,7 GB frei, kein Modell | Qwen3-4B Q4_K_M (8B möglich)                                                                  | Zweitsprecher, nah an carpu-world; Embeddings, falls der vps nicht reicht | DOCUMENTED     |
| carpuncle-vps           | 4 Kerne, 7,9 GB RAM, 7,2 GB frei                 | Qwen3-1.7B Q4_K_M (4B zu knapp); bge-m3 nur, wenn der RAM reicht                              | Director, kurze Reaktionen, Zusammenfassungen                             | DOCUMENTED     |
| carpuncle-pc (optional) | RTX 4060                                         | Qwen3-8B Q4_K_M, Vulkan                                                                       | Premium für lange Antworten, nur bei ≥6 GB VRAM frei                      | optional       |
| carpuncle-laptop        | 4 Kerne, 1,9 GB RAM                              | kein Modell                                                                                   | MCP und Vermittlung                                                       | USER_SPECIFIED |

Hardware laut Claude-Faktencheck 30.11., 08:40–08:50 MEZ (bei Claude LIVE_VERIFIED, für uns DOCUMENTED). Alle Geräte ohne GPU und ohne Swap. Tempo ist eine Schätzung.
Laufzeit
llama.cpp llama-server als systemd-Dienst pro Server, OpenAI-kompatibel, nur an localhost gebunden. Kein Ollama, kein LM Studio.
Warum eine Familie
Gleiche Modellfamilie auf allen Servern hält Lanas Stimme und das Prompt-Format gleich, egal welcher Server antwortet.
Eine Lana
Persona, Systemprompt und Gedächtnis liegen einmal in D1. Der Router hängt sie an jede Anfrage, der Server ist austauschbar.
Lastverteilung
Director-Tick verteilt die Sprecher einer Runde parallel auf die Server. Drei Figuren antworten dann gleichzeitig statt nacheinander. Die Rechenleistung addiert sich nicht: jede einzelne Anfrage läuft auf genau einem Server.
Failover
Router prüft /health und /v1/models pro Minute, merkt sich den Zustand im Durable Object, nimmt kranke Server aus der Rotation. Reihenfolge: PC (wenn online) → cloud → server → vps.
Tempo
4B-Modell auf wenigen CPU-Kernen: grob 5–15 Token/s, Schätzung. Deshalb Director mit 1–3 vollen Sprechern pro Runde.
Embeddings
bge-m3 lokal auf carpuncle-vps, wenn der RAM neben Qwen3-1.7B reicht, sonst auf carpuncle-server; nicht Workers AI, weil Workers AI erotische Inhalte ausschließt. Vectorize speichert nur die Vektoren.
Prüfung
Deutsch-Qualität und Verweigerungsverhalten von Qwen3 bei fiktiven Adult-Szenen sind UNVERIFIED; fester Testsatz in R2.
Apps

| Variante           | Aufwand | Windows                                                                      | Android                             | Bewertung                                       |
| ------------------ | ------- | ---------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------- |
| A: nur PWA         | niedrig | Installation über Edge                                                       | Installation über Chrome            | schnellster Start, keine echte App-Datei        |
| B: Web + Tauri 2   | mittel  | Edge-Browser, keine Installation, auch keine PWA (Entscheidung Agent 30.11.) | Tauri-2-APK aus derselben Codebasis | gewählt                                         |
| C: PWA + Capacitor | mittel  | nur über Community-Electron                                                  | reif, große Plugin-Auswahl          | Ersatz für Android, falls Tauri hakt            |
| D: getrennt nativ  | hoch    | WinUI/.NET                                                                   | Kotlin                              | drei Codebasen, kein Vorteil für Chat und Spiel |

Eine Codebasis für Lana-App, Spiel-App, Web und beide Plattformen; Updates am Edge wirken sofort überall.
Tauri 2 liefert die Android-APK; auf Windows reicht der Edge-Browser, damit liegt auf dem PC kein Programm, kein Dienst und keine PWA-Installation.
Die Web-App ist ab R4 sofort nutzbar, die Android-Hülle in R5 kommt ohne Umbau dazu.
Eine portable Windows-Fassung nur falls nötig, später, nach Prüfung und nur im erlaubten Projektstamm.
Google Play verbietet Apps mit sexuellen Inhalten, also signierte APK von deiner Domain statt Play Store.
Builds laufen nicht auf dem PC, sondern in GitLab CI.
Auch im Browser entstehen Cookies und Cache im Edge-Profil; die Web-App legt keine Chats und Lana-Daten offline ab.
Spiel V0.1 und R6
Ideen aus allen alten Entwürfen, ohne alte Figuren, Datenbanken und Pfade. Alle Figuren erstellt der User, bis 10, fiktiv, 18+.
Übernommene Ideen
Alle59
V0.137
R616
Später6

| Idee                                  | Inhalt                                                                                                                                                                                                                                    | Quelle                                              | Phase  |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------ |
| Alles aus dem Chat                    | Welt, Szenen und Reaktionen entstehen aus dem Gesprächsverlauf, keine vorgefertigten Dialoge                                                                                                                                              | Status 01.08.                                       | V0.1   |
| Figur als eigenständige KI            | eigene Persönlichkeit, eigenes Gedächtnis, eigene Ziele (Ziele-Feld im Profil)                                                                                                                                                            | Status 01.08.                                       | V0.1   |
| Figuren reden miteinander             | Figur spricht Figur im selben Tick an und antwortet logisch auf sie und den User                                                                                                                                                          | Status 01.08. + Gruppenentwurf                      | V0.1   |
| Director-Tick                         | pro Nachricht 1–3 volle Sprecher, Rest kurz oder still, Budget pro Tick                                                                                                                                                                   | Gruppenentwurf                                      | V0.1   |
| Antwortformat                         | Gedanken, Handlung und Rede getrennt dargestellt                                                                                                                                                                                          | Gruppenentwurf                                      | V0.1   |
| Längenbänder                          | kurz, mittel, lang, ultra; per Nachricht überschreibbar                                                                                                                                                                                   | Gruppenentwurf                                      | V0.1   |
| Figuren-Editor mit Katalogen          | Aussehen, Stil, Kleidung, Persönlichkeit, Stimme, Sprechgewohnheiten, Biografie als Auswahl plus Freitext                                                                                                                                 | Prompt v5.3 + Gruppenentwurf                        | V0.1   |
| Erwachseneninhalte als Präferenz      | Feature-Kategorie pro Figur, opt-in, nur 18+ und fiktiv                                                                                                                                                                                   | Prompt v5.3                                         | V0.1   |
| Grenzen pro Figur                     | harte Grenzen, weiche Grenzen, ausdrückliche Wünsche                                                                                                                                                                                      | Gruppenentwurf                                      | V0.1   |
| Vorlagen-Archetypen                   | alte Figuren nur als abstrahierte Vorlage zur Auswahl, nie automatisch angelegt                                                                                                                                                           | Codeaudit 09.10. + Prompt v5.3 + Gesamtplan 29.11.  | V0.1   |
| 18+-Gate und Prüfung                  | Alter ab 18 systemseitig, fiktiv, keine realen Personen, max. 10 Figuren                                                                                                                                                                  | Gesamtplan 29.11. + Gruppenentwurf                  | V0.1   |
| Stabile IDs                           | Umbenennen einer Figur lässt Erinnerungen und Beziehungen intakt                                                                                                                                                                          | Gruppenentwurf                                      | V0.1   |
| User als Akteur                       | der User hat wie die Figuren Anwesenheit und Position in der Welt                                                                                                                                                                         | Codeaudit 09.10.                                    | V0.1   |
| Startort mit Räumen und Objekten      | apartment-01 mit Räumen, Möbeln und Positionen als Szenenkontext                                                                                                                                                                          | Codeaudit 09.10. + Gesamtplan 29.11.                | V0.1   |
| Lebende Szene                         | Ort, Anwesende, Ziel, Beats, offene Fäden nach jedem Tick fortgeschrieben                                                                                                                                                                 | Gruppenentwurf                                      | V0.1   |
| Gesprächsräume                        | Gruppenchat und 1:1-Unterhaltung mit einer Figur, Mitglieder pro Raum                                                                                                                                                                     | Codeaudit 09.10.                                    | V0.1   |
| Stimmung                              | regelbasierte Stimmung pro Figur, ändert sich durch Ereignisse                                                                                                                                                                            | Codeaudit 09.10.                                    | V0.1   |
| Gerichtete Beziehungen                | Figur→User und Figur→Figur asymmetrisch, mit Vertrauen, Spannung, Status                                                                                                                                                                  | Codeaudit 09.10. + Gruppenentwurf                   | V0.1   |
| Beziehung live im Prompt              | aktueller Beziehungszustand statt festem Text bei jeder Antwort                                                                                                                                                                           | Codeaudit 09.10.                                    | V0.1   |
| Merk dir das                          | ausdrücklich gespeicherte Erinnerung, Abruf auch nach Neustart                                                                                                                                                                            | Codeaudit 09.10.                                    | V0.1   |
| Privat vor geteilt                    | Erinnerungen standardmäßig privat, Weitergabe an andere Figuren nur mit Freigabe-Prüfung                                                                                                                                                  | Codeaudit 09.10.                                    | V0.1   |
| Ereignisse mit Herkunft               | Ereignis-Graph, jede Erinnerung zeigt auf ihr Ursprungsereignis                                                                                                                                                                           | Codeaudit 09.10.                                    | V0.1   |
| Begrenzter Abruf                      | nach Besitzer, Zeit und Wichtigkeit gefiltert, mit Obergrenze                                                                                                                                                                             | Codeaudit 09.10.                                    | V0.1   |
| Gedächtnis in 3 Scopes                | Figur, Gruppe, Beziehung; Kurzzeit und Rolling-Zusammenfassung                                                                                                                                                                            | Gruppenentwurf                                      | V0.1   |
| Kurz- und Langzeitgedächtnis je Figur | pro Figur getrennt geführt, für Interaktionen mit anderen Figuren teilbar (über Privat vor geteilt)                                                                                                                                       | Status 01.08.                                       | V0.1   |
| Versprechen und offene Fäden          | eigene Gedächtnisart, die Szene greift sie wieder auf                                                                                                                                                                                     | Gruppenentwurf                                      | V0.1   |
| Streaming                             | Antworttext erscheint schon während der Erzeugung                                                                                                                                                                                         | Codeaudit 09.10.                                    | V0.1   |
| Sperre pro Figur, Abbruch             | eine Figur spricht nie doppelt, laufende Runde lässt sich abbrechen                                                                                                                                                                       | Codeaudit 09.10.                                    | V0.1   |
| Consent und Löschen                   | Figur samt Gedächtnis nachweisbar löschbar                                                                                                                                                                                                | Gesamtplan 29.11.                                   | V0.1   |
| Audit-Spur pro Welt                   | jede Änderung an Welt und Figuren nachvollziehbar                                                                                                                                                                                         | Codeaudit 09.10.                                    | V0.1   |
| Budget und Quoten                     | Token- und Aufruflimit pro Tick und Tag                                                                                                                                                                                                   | Masterplan 02.04. + Gruppenentwurf                  | V0.1   |
| Kein Datenverlust                     | Endgeräte zeigen nur an, Zustand liegt zentral                                                                                                                                                                                            | Hybrid-Architektur                                  | V0.1   |
| Gleicher Stand auf allen Geräten      | Web, Windows und Android sehen dieselbe Welt                                                                                                                                                                                              | Masterplan 02.04.                                   | V0.1   |
| Weltlogik aus carpu-world             | Gruppe bis 10 und vorhandene Spielfunktionen, Umfang nach R1                                                                                                                                                                              | carpu-world (R0)                                    | V0.1   |
| Nutzerangaben haben Vorrang           | Angaben des Users schlagen Figurenerinnerung; jede Korrektur und jeder Konflikt wird protokolliert                                                                                                                                        | Cowork-Plan 30.11. + Gruppenentwurf                 | V0.1   |
| Freigabe und Abbruch pro Spielauftrag | jeder Spielauftrag an Lana braucht Freigabe und lässt sich abbrechen                                                                                                                                                                      | Cowork-Plan 30.11. + Codeaudit 09.10.               | V0.1   |
| Abnahme-Rundlauf                      | echter Modellaufruf über Lana plus Chat- und Speicher-Rundlauf nach Neustart, nicht nur /health                                                                                                                                           | Cowork-Plan 30.11.                                  | V0.1   |
| Begrenzte Autonomie                   | Figur meldet sich nach einer Pause von selbst, mit Tageslimit                                                                                                                                                                             | Codeaudit 09.10.                                    | R6     |
| Ambient-Ticks                         | Figuren reden untereinander, während der User schweigt                                                                                                                                                                                    | Gruppenentwurf                                      | R6     |
| Mitleseansicht                        | Gespräche zwischen Figuren voll, gekürzt oder nur in der Szene sichtbar                                                                                                                                                                   | Gruppenentwurf                                      | R6     |
| 7-Tage-Konsolidierung und Roharchiv   | Sitzungen nach 7 Tagen konsolidieren, Rohchat dauerhaft nach R2; erst aktiv nach Tests mit synthetischen Daten                                                                                                                            | Gruppenentwurf + Cowork-Plan 30.11.                 | R6     |
| Kategorisiertes Wissen                | 15 Wissenskategorien als Kontext pro Figur, Gruppe und Beziehung                                                                                                                                                                          | Gruppenentwurf + Cowork-Plan 30.11.                 | R6     |
| Langsame Figurenanpassung             | Figuren verändern sich schrittweise über die Zeit aus dem Verlauf, ohne das Profil des Users zu überschreiben                                                                                                                             | Cowork-Plan 30.11.                                  | R6     |
| Konfliktregel                         | Wahrheit vor Neuestem, Gleichstand bleibt UNGEKLÄRT                                                                                                                                                                                       | Gruppenentwurf                                      | R6     |
| Semantische Suche über Jahre          | Vectorize mit lokal erzeugten Embeddings                                                                                                                                                                                                  | Gruppenentwurf + Codeaudit 09.10.                   | R6     |
| Erinnerungs-Export                    | Gedächtnis einer Figur oder Gruppe exportieren                                                                                                                                                                                            | Codeaudit 09.10.                                    | R6     |
| Hintergrundjobs                       | Warteschlange für lange Aufgaben wie Import und Zusammenfassung                                                                                                                                                                           | Zielarchitektur                                     | R6     |
| Weitere Räume und Objekte             | additiv zum Startort, ohne Welt-Umbau                                                                                                                                                                                                     | Codeaudit 09.10.                                    | R6     |
| Mehrere Welten                        | je Welt ein Durable Object                                                                                                                                                                                                                | Zusammenlegung 30.11.                               | R6     |
| PC-GPU-Premium                        | lange Antworten auf der RTX 4060, wenn der PC an und frei ist                                                                                                                                                                             | Gesamtplan 29.11.                                   | R6     |
| Grafik-Pipeline                       | konsistente Bilder je Figur und Szene, gleichbleibendes Aussehen pro Figur, aus dem Kontext erzeugt; eigene Bildroute, Bildmodell optional auf der PC-GPU wenn an, kein Dauerdienst, Workers AI ausgeschlossen; Modell und Host UNGEKLÄRT | Status 01.08. (Baustein, Phase 2) + Zielarchitektur | R6     |
| Medienausbau Stufe 1                  | Bilder und kurze Clips zuerst; vorher Lizenz, VRAM, Kostenlimit und Inhaltsregeln prüfen                                                                                                                                                  | Cowork-Plan 30.11.                                  | R6     |
| Nähe- und Bindungsanzeige             | optionale, sichtbare und abschaltbare Anzeige der gerichteten Beziehungswerte; keine versteckte Metrik, keine Belohnungsschleife                                                                                                          | Prompt v5.3 (umgedeutet)                            | R6     |
| Medienausbau Stufe 2 und 3            | danach Video, zuletzt Live-Videochat; je Pfad Lizenz, VRAM, Kostenlimit und Inhaltsregeln prüfen                                                                                                                                          | Cowork-Plan 30.11.                                  | später |
| Hochwertige Grafik                    | grafische Ansicht der Welt, Technik offen                                                                                                                                                                                                 | Status 01.08. + Codeaudit 09.10.                    | später |
| Gegenstände und Shop                  | Feature-Kategorie für Spielgegenstände, auch Erwachsenen-Items; Bezahlung offen                                                                                                                                                           | Prompt v5.3                                         | später |
| Messenger-Anbindung                   | Telegram oder Discord erst nach Prüfung der Plattformregeln                                                                                                                                                                               | Masterplan 02.04.                                   | später |
| Live-Ansicht rund um die Uhr          | Welt läuft sichtbar weiter, auch ohne Eingabe                                                                                                                                                                                             | Hybrid-Architektur                                  | später |
| Eigene Stimme pro Figur               | Sprachausgabe mit eigener Stimme je Figur; TTS-Modell UNGEKLÄRT                                                                                                                                                                           | Prompt v5.3 + Gesamtplan 29.11.                     | später |

Quellen: Status 01.08. ist der KI-Girlfriend-Spiel-Status, Codeaudit 09.10. die Prüfung der Python- und Node-Welt, Zielarchitektur und Hybrid-Architektur die alten Architekturentwürfe, Masterplan 02.04. der Infrastruktur-Masterplan, Prompt v5.3 der alte Gemini-Prompt, Cowork-Plan 30.11. der Copilot-Cowork-Plan auf Basis von Bauauftrag carpu.eu und Codeaudit, dazu Gruppenentwurf und Gesamtplan vom 29.11.
Speicher
Konflikt
Diese Page sah D1 und Durable Object vor, Handbuch Phase 4 und carpu-world arbeiten mit SQLite. UNGEKLÄRT, bis du entscheidest.
Empfehlung V0.1
V0.1 baut auf carpu-world mit seiner SQLite-Datei auf carpuncle-server auf: läuft schon, erzwingt Alter ≥18 in der Datenbank, schnellster Weg.
Zielbild ab R6
Migration nach D1 und Durable Object, sobald mehrere Server das Spiel hosten.
Zielarchitektur
Durable Object pro Spielwelt als einziger Schreiber, D1 als dauerhafte Wahrheit, R2 als unveränderliches Roharchiv, Vectorize für semantische Suche.
Warum langfristig nicht SQLite
Drei gleichberechtigte Hosts bräuchten Synchronisation; fällt der Host mit der Datei aus, ist die Welt weg. Für V0.1 mit einem Spiel-Host ist das hinnehmbar.
Warum Edge
Zustand und Gedächtnis unabhängig vom Server, Failover ohne Datenverlust, passt zu deinem Hosting auf Cloudflare.
Isolation
Scopes Figur, Gruppe, Beziehung als Spalten mit Pflichtfilter; eigene D1-Datenbank fürs Spiel, getrennt von lana-memory.
Offen
Ob Cloudflare-AGB fiktive Adult-Texte in D1 und R2 erlauben, ist UNVERIFIED und wird vor R4 geprüft.
Verworfen
Feste Figuren Aria, Nova, Luna, Mia, Carla, Lena und die 6 Girls aus Prompt v5.3: Regel 0 Seeds, höchstens Archetyp-Vorlage.
Alte Datenbanken und Schemas (7 Tabellen der Python-Welt, Node-Store, vw_*-Tabellen, memory.json): neues D1-Schema, keine Migration.
Alte Pfade und Ordnerstrukturen: nur der Projektstamm gilt.
Zwei parallele Welten in Python und Node: eine Spiellogik im Durable Object.
Lana als Spielfigur: Identität bleibt getrennt, bis du anders entscheidest.
Windows als Master und ComfyUI als Dauerdienst auf dem PC: PC nur GPU.
Laptop als Renderer oder GPU-Knoten: Laptop hat 0 Rechenlast.
Ollama sowie Azure, Gemini, OpenAI und Claude als Spielmodell: deine Regel und deren Richtlinien.
UE5-Pixel-Streaming und Multiplayer: hoher Aufwand, kein Nutzen für V0.1.
HTTP-Basic-Login und Dienste nur auf localhost ohne Auth: ersetzt durch Auth am Edge.
Entra ID als Login: Auth läuft über Cloudflare.
Teams-Bot: Arbeitsplattform, für 18+-Inhalte ungeeignet.
Cloudflare Tunnel als Netzweg: Entscheidung Thomas 13.11.2026, ersetzt durch HTTPS-Eingang mit Cloudflare-Proxy, Firewall und Access.
Keyword-getrackte Sucht-Metrik aus Prompt v5.3: manipulative Bindungsmechanik; übernommen ist nur die abschaltbare Nähe-Anzeige.
Schlüssel- und Credential-Ideen aus den Architektur-Dokumenten: keine Spielideen, nichts davon übernommen.
Spielzustand und Netz
Primär pro Welt
Jede Spielwelt ist ein Durable Object. Es serialisiert alle Züge, schreibt nach D1 und vergibt Modellaufrufe an den Router. Keine Server-zu-Server-Synchronisation nötig.
carpu-world
Gleicher Code auf allen drei Servern, aktiv nur auf carpuncle-server mit einer SQLite-Datei. Empfehlung: in V0.1 Primär für die Spielwelt; ab R6 Übernahme ins Durable Object, wenn mehrere Server hosten.
Spiel-Runtime pro Server
Zustandslos, auf allen drei Servern gleich, damit jeder Server Spiel-Host sein kann.
Netz
Entscheidung Thomas 13.11. (DOCUMENTED): keine Cloudflare Tunnel. Gewählt: je Server ein öffentlicher HTTPS-Eingang auf eigener Domain, Proxy-DNS über Cloudflare, Firewall nur für Cloudflare-Adressbereiche, davor Cloudflare Access bzw. Service-Token für den Router-Worker. Mesh-Weiterleitungen 18080–18090 laufen weiter, bis der HTTPS-Weg abgenommen ist.
Verworfen
Cloudflare Tunnel (cloudflared). Die frühere Deutung „keine Tunnel = SSH-Weiterleitungen“ war falsch.
Laptop
Port 8030 auf allen Schnittstellen (B15) wird geschlossen bzw. auf localhost gelegt; Zugriff nur über gateway.lana-ki.de mit Auth.
Lastverteiler
Routing im Worker statt Cloudflare Load Balancing, weil der Lastverteiler kostenpflichtig ist (Preis UNVERIFIED).
Phasenplan R1–R6
Jede Phase später als vollständige PowerShell-7-Datei mit DryRun, Readback und Test. Apply nur mit Work-ID aus lana-master-state.json und getipptem JA. Noch kein Code.
1
R1 Lesende Prüfung
carpu-world, RAM und CPU aller Server, Laptop-Dienste
2
R2 Modelle pro Server
llama-server auf cloud, server, vps
3
R3 Kopplung und Router
HTTPS-Eingänge, Firewall, Access, lana-router, eine Lana
4
R4 Web-App auf Cloudflare
lana-ki.de und carpu.eu, Spiel V0.1
5
R5 Android-APK, Windows im Browser
Tauri 2 für Android, Build in GitLab CI; Windows ohne Installation
6
R6 Spiel-Features
Autonomie, Ambient-Ticks, Wochenimport, Grafik-Pipeline, Nähe-Anzeige, weitere Welten
R1 Lesende Prüfung von carpu-world
Ergebnis
Inventar von carpu-world: Endpunkte, Datenablage, Figuren- und Gruppenlogik, Modellpfad, Unit-Datei. Dazu RAM, CPU, Platte aller drei Server, Vergleich main.py cloud gegen server/vps, Stand Orchestrator :7534.
Stand 30.11.
Hardware und carpu-world-Kern laut Claude-Faktencheck erfasst (DOCUMENTED); offen sind Endpunkte im Detail, main.py-Abweichung und Orchestrator.
Skript
Get-LanaWorldInventory.ps1 und Get-LanaNodeCapacity.ps1, nur lesend
Abnahmetest
PID und Uptime von carpu-world.service vor und nach identisch; nur lesende Befehle im Log; Bericht ohne Secrets und IPs
Freigabe
Lesender Lauf mit Work-ID aus lana-master-state.json; keine Schreibfreigabe nötig
R2 Modelle pro Server
Ergebnis
Je ein llama-server als systemd-Dienst auf cloud, server, vps mit dem Modell aus der Tabelle oben, an localhost gebunden
Skript
Setup-LanaNodeModel.ps1 pro Server, Test-LanaNodeModel.ps1
Abnahmetest
/health und /v1/models grün; Tempo gemessen; deutscher Testsatz und fiktiver 18+-Testsatz ohne Verweigerung; mindestens 25 % RAM frei; carpu-world unberührt
Freigabe
CPU-Inferenz als Übergang entschieden (Agent 30.11., von Thomas delegiert); llama.cpp-Quelle; Apply pro Server mit JA
R3 Kopplung und Router
Ergebnis
Je Server ein HTTPS-Eingang (Reverse Proxy vor llama-server und Spiel-Runtime) auf eigener Domain, DNS über Cloudflare geproxt, Firewall nur für Cloudflare-Adressbereiche; Cloudflare Access mit Service-Token für den Worker lana-router (Health, Gewichte, Failover); Lana-Persona in D1; Orchestrator auf den Router umgestellt. Kein Cloudflare Tunnel.
Skript
Setup-LanaHttpsIngress.ps1, Set-LanaCloudflareFirewall.ps1, Setup-LanaRouter.ps1, Test-LanaFailover.ps1
Abnahmetest
Ein llama-server gestoppt (nie carpu-world): Router weicht in unter 60 s aus, Antwort bleibt Lana; direkter Zugriff am Cloudflare-Proxy vorbei wird von der Firewall abgewiesen; Anfrage ohne Service-Token scheitert an Access; Mesh-Weiterleitungen parallel noch aktiv
Freigabe
DNS-Einträge cloud.carpuncle.de, server.carpuncle.eu, vps.carpu.org, api.lana-ki.de geproxt anlegen bzw. umstellen, Firewall-Regeln je Server, Access-Apps und Service-Token, Angleichung main.py; Abschaltung Mesh und Entfernen der alten A-Einträge erst separat
R4 Web-App auf Cloudflare
Ausgangscode
Claude-PWA-Prototyp exports\carpuncle-app-20261130 (Status, Lana, Spiel); nicht auf dem PC starten
Ergebnis
Pages-Apps auf lana-ki.de und carpu.eu, Auth und 18+-Gate, Figuren-Editor, Gruppenchat, Durable Object pro Welt, D1-Schema fürs Spiel, Spiel V0.1 komplett
Skript
Deploy-LanaWebApps.ps1, Test-LanaGameV01.ps1
Abnahmetest
Echter Modellaufruf über Lana; Chat- und Speicher-Rundlauf nach Neustart; Figur anlegen, 11. Figur abgelehnt, Alter unter 18 abgelehnt; Runde mit 3 Figuren; Neustart eines Servers ohne Datenverlust; Figur löschen entfernt Gedächtnis nachweisbar; Altersverifikation der Nutzer greift vor dem ersten Zugang; Moderation (E16) aktiv; carpu.eu-Apex zeigt die Spiel-App statt der bisherigen vps-Seite
Neu
Altersverifikation der Nutzer vor jeder Veröffentlichung (carpu-world prüft nur das Alter der Figuren) plus Moderation (E16); Abnahmekriterium
Freigabe
Deploy auf beide Domains; Ersetzen der Apex-Seite auf carpu.eu; Cloudflare-AGB-Prüfung; Altersverifikation der Nutzer nach deutschem Recht geklärt
R5 Android-APK, Windows im Browser
Ergebnis
Tauri-2-APK für Android, gebaut in GitLab CI, Verteilung über deine Domain; unter Windows werden carpu.eu und lana-ki.de normal in Edge geöffnet, ohne Installation
Skript
.gitlab-ci.yml-Jobs plus Test-LanaAppBuild.ps1
Abnahmetest
APK installiert sich auf deinem Android-Gerät, Login und Chat laufen; in Edge unter Windows laufen Login und Chat ohne Installation und ohne Lana-Daten im Offline-Speicher
Freigabe
Ablage der Signaturschlüssel für die APK
R6 Spiel-Features
Ergebnis
Die 16 R6-Ideen aus der Tabelle Übernommene Ideen: begrenzte Autonomie, Ambient-Ticks, Mitleseansicht, 7-Tage-Konsolidierung, kategorisiertes Wissen, langsame Figurenanpassung, Konfliktregel, semantische Suche, Export, Hintergrundjobs, weitere Räume, mehrere Welten, PC-GPU-Premium, Grafik-Pipeline, Medienausbau Stufe 1, Nähe- und Bindungsanzeige
Skript
je Feature ein eigenes Setup- und Test-Skript
Abnahmetest
Konsolidierung erst mit synthetischen Daten grün; Import ist idempotent; Budget pro Tick und Tag hält; Medienpfad nur nach Lizenz-, VRAM-, Kosten- und Inhaltsprüfung; Stichprobe findet alte Aussagen wieder; PC aus ändert nichts am Betrieb
Freigabe
pro Feature einzeln
Eigener Auftrag: Laptop-Rückbau
Ziel
carpuncle-laptop nur noch Auth-Knoten, MCP und Vermittlung
Umfang
lana-backend, lana-slack, Vaultwarden, caddy zurückbauen oder verlegen
Bedingung
vorher Sicherung mit Readback; jeder Schritt nur mit Work-ID aus lana-master-state.json und deiner Freigabe
Bestand laut R0

| Komponente                              | Ort                                                                              | Stand                                                                                                                                                                                                                                  |
| --------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| lana-ki.service v0.2.0                  | cloud, server, vps                                                               | läuft, /health 200                                                                                                                                                                                                                     |
| Qwen3-4B Q4_K_M auf CPU                 | nur carpuncle-cloud                                                              | läuft, Prozess 7,0 GB bei n_ctx 8192; Qwen3-8B Q4_K_M liegt als Datei bereit (Faktencheck 30.11.)                                                                                                                                      |
| carpu-world                             | Code auf cloud, server, vps (gleicher Hash); Unit nur auf carpuncle-server aktiv | Python-stdlib, Port 18080 lokal, eine SQLite-Datei; Tabellen Figuren (Alter ≥18 per DB erzwungen), Nachrichten mit FTS, Medien; max. 10 aktive Figuren, aktuell 0; OpenAI-kompatibler Modellaufruf, Timeout 180 s (Faktencheck 30.11.) |
| carpu.eu-Apex                           | hängt am carpuncle-vps                                                           | zeigt die Seite „carpuncle-vps · Carpuncle Cloud“; wird in R3/R4 durch die Spiel-App ersetzt                                                                                                                                           |
| Mesh-Weiterleitungen 18080–18090 (SSH)  | carpuncle-cloud                                                                  | läuft; laut Gesamtabgleich 20.11. ist offen, ob das Tunnelverbot auch SSH-Rücktunnel umfasst                                                                                                                                           |
| Orchestrator                            | server, vps                                                                      | zeigt auf :7534, dort lauscht nichts                                                                                                                                                                                                   |
| main.py                                 | cloud gegen server/vps                                                           | weicht ab (132 gegen 128 Zeilen)                                                                                                                                                                                                       |
| Gateway und Auth (Stand 29.11., Claude) | gateway.lana-ki.de, auth.lana-ki.de                                              | /mcp liefert 401 und verweist auf OAuth über auth.lana-ki.de (PKCE S256, Token 15 min, /register); D1 lana-memory hatte 0 Tabellen; MCP initialize mit Token noch nie ausgeführt                                                       |
| 8 Worker + D1 lana-memory               | Cloudflare                                                                       | ai-gateway-proxy (gateway.lana-ki.de), lana-memory (memory.lana-ki.de), lana-ai-router, lana-ki-auth, lana-ki-chat, lana-ki-landing, lana-ki-mcp-proxy, embed-debugger; /mcp ohne Token 401                                            |
| Zonen                                   | Cloudflare (live gelesen 30.11.)                                                 | 6 aktiv, alle Free: carpu.eu, carpuncle.de, carpuncle.eu, carpu.org, lana-ki.app, lana-ki.de                                                                                                                                           |
| Cloudflare Tunnel                       | Cloudflare (live gelesen 30.11.)                                                 | lana-pixel-ssh, healthy, 4 Verbindungen Frankfurt, Hostname pixel-ssh.carpuncle.eu; Konflikt mit Entscheidung 13.11., nicht anfassen                                                                                                   |
| Zero Trust und Access                   | Cloudflare (live gelesen 30.11.)                                                 | Organisation Carpuncle Cloud; Apps: auth.lana-ki.de (Authorize), pixel-ssh, docs.lana-ki.de, lana-ki-chat, App Launcher, WARP-Login, OpenAI- und Bitwarden-SSO, Lesezeichen gateway/mcp                                                |
| Pages                                   | Cloudflare (live gelesen 30.11.)                                                 | nur lana-docs (docs.lana-ki.de)                                                                                                                                                                                                        |
| Claude-PWA-Prototyp                     | PC, exports\carpuncle-app-20261130                                               | Ausgangscode für R4, nicht auf dem PC starten                                                                                                                                                                                          |
| lana-backend Port 8030                  | carpuncle-laptop                                                                 | auf allen Schnittstellen offen, 2 Figuren (B15)                                                                                                                                                                                        |
| Vaultwarden, lana-slack, caddy          | carpuncle-laptop                                                                 | B14; Rückbau als eigener Auftrag                                                                                                                                                                                                       |
| lana-mcp-http                           | carpuncle-laptop                                                                 | läuft, 6 Tools                                                                                                                                                                                                                         |
| ki_game V0.1 (apartment-01/Aria)        | –                                                                                | nirgends installiert                                                                                                                                                                                                                   |

R0-Prüfung vom 30.11.2026 durch Claude, für diese Page DOCUMENTED, nicht selbst gemessen.
UNGEKLÄRT
P1: Laut Gesamtabgleich 20.11. ist auf lana-ki.de ein öffentliches Handbuch (17 MB) abrufbar, das IPs, Tenant- und Abo-IDs und Mailadressen enthält. Ob es noch online ist, ist nicht geprüft.
P1: Die Access-App „Lana“ ist nur ein Bookmark und schützt nichts.
Auth auf dem Laptop: Ist der Laptop aus, darf der Login nicht ausfallen. Am Edge existieren bereits lana-ki-auth und eine Access-App für auth.lana-ki.de; Vorschlag: Auth bleibt dort, der Laptop macht MCP und Vermittlung.
Konflikt: Der bestehende Cloudflare Tunnel lana-pixel-ssh (healthy) widerspricht der Entscheidung vom 13.11. „keine Cloudflare Tunnel“. Nicht anfassen; auf welchem Gerät der Connector läuft, ist offen.
Konflikt: Eine Claude-Sitzung vom 23.11. hat im privaten GitHub-Repo carpu1986-ki/Lana das Plugin carpuncle-github-app gebaut und plante einen Draft-PR auf dem Branch carpu/compassionate-cannon-1jil1k. Das widerspricht „GitLab bevorzugt, keine neue GitHub-Abhängigkeit“. Empfehlung: nicht mergen.
lana-ki.app hat laut R0 eine Web-Bindung mit HTTP 200; vor jeder Änderung klären, was dort läuft.
Anbindung der PC-GPU an den Router ohne Tunnel (bisher per SSH-Rückweiterleitung geplant).
Bestehende ungeproxte A-Einträge der Server: nach Abnahme R3 entfernen oder behalten.
Speicher V0.1: Empfehlung SQLite in carpu-world auf carpuncle-server, Migration nach D1 und Durable Object in R6. Deine Entscheidung steht aus.
llama.cpp-Quelle: Original liegt auf GitHub, ein gepflegter GitLab-Mirror oder ein Distro-Paket ist UNVERIFIED.
carpu-world fehlt laut Stand als Eintrag in Master Rev. 87.
B14 und B15: Laptop-Rückbau als eigener Auftrag geplant, Termin und Freigabe offen.
Die 2 Figuren im Laptop-Backend: übernehmen als vom User erstellt, archivieren oder ignorieren. Spiel startet mit 0 Figuren.
Cloudflare-AGB für fiktive Adult-Inhalte in Pages, D1 und R2.
Grafik-Pipeline: welches Bildmodell und auf welchem Host (PC-GPU optional, Workers AI ausgeschlossen).
Eigene Stimme pro Figur: welches TTS-Modell und wo es läuft.
Medienausbau: Modelle und Hosts für Clips, Video und Live-Videochat.
Altbestand: endpoint.env-Anbieter, README.md-Hash, Job 1, OVH-Bestätigung.
Externe GPU-Quellen (Archiv 29.11.)
Nachweise
Gruppenentwurf KI-Freundinnen-Gruppe
pages.grok.bot
Google Play: Inappropriate Content
support.google.com
Tauri 2
tauri.app
Capacitor
capacitorjs.com
Cloudflare IP-Bereiche
cloudflare.com
Access Service-Token
cloudflare.com
Durable Objects
cloudflare.com
D1 Limits
cloudflare.com
llama.cpp
github.com
Qwen3-4B GGUF
huggingface.co
HF Content Policy
huggingface.co