# Anbieterprüfung: Offenes LLM für ein Erwachsenen-Rollenspiel (Stand Dezember 2026, Budget \< 50 €/Monat)

Kurzantwort: RunPod verbietet laut eigenen Terms of Service (Stand 24.03.2026) ausdrücklich „pornography or graphic adult content“ – die Vorrecherche ist hier korrekt, die Blog-Behauptung von cling-ai.com ist widerlegt. Im 50-€-Budget sind ein 24/7 gemietetes GPU-System nirgends darstellbar; realistisch sind (a) ein selbst betriebener Qwen3 auf eigener Hardware hinter Cloudflare oder (b) eine Pay-per-Token-API bei einem Anbieter, dessen AGB legale Erwachseneninhalte nicht verbieten (DeepInfra, OpenRouter mit passendem Provider) bzw. stundenweise GPU-Miete bei TensorDock/SaladCloud. Wichtigste Korrektur: Hetzner – oft als „eigener Server“ gedacht – verbietet in den AGB pornografisches Material und ist damit für dieses Projekt ungeeignet.

## TL;DR

- **RunPod (Pods + Serverless) ist ausgeschlossen:** Die ToS (Abschnitt 6) zählen „pornography or graphic adult content, images, or other adult products“ zu unzulässigen Inhalten, mit Kontosperre und „lifetime ban“ als Sanktion; ebenso verbieten Together AI („constitutes pornography“), Novita AI („Is sexually explicit“) und Hetzner („pornographic or obscene material“) solche Inhalte.\[1\]\[2\]
- **Erwachseneninhalte nicht verboten bzw. ausdrücklich vorgesehen:** Featherless („may produce content that is not suitable for minors“), SaladCloud (Adult-Workloads als Opt-in für Hosts), TensorDock (nur CSAM/nicht-einvernehmliche Inhalte verboten), DeepInfra (keine Regelung), OpenRouter (18+, Regeln je Modell/Provider); Vast.ai und Hyperbolic verbieten nur „obscene“ Inhalte – rechtliche Grauzone.\[3\] Cloudflare-CDN/Workers für legale Inhalte ist nach den Bedingungen nicht verboten.
- **Empfehlung:** Qwen3 (Apache 2.0, keine inhaltlichen Nutzungsbeschränkungen) selbst auf eigener Hardware betreiben und über Cloudflare Tunnel/CDN ausliefern; als Fallback/Lastspitzen eine Pay-per-Token-API (DeepInfra) – beides passt ins Budget, 24/7-GPU-Miete (≥ ca. 65 US-$/Monat beim Vast-Floor bis rund 255 US-$/Monat für eine TensorDock-4090, laut inferencehub.org „about $255 per GPU per month running 24/7“) dagegen nicht. Rechtlich zwingend: geschlossene Benutzergruppe nach § 4 Abs. 2 JMStV mit zweistufiger Altersverifikation.

## Key Findings – Vergleichstabelle

Hinweise zur Tabelle: Preise in US-$ pro GPU-Stunde bzw. pro 1 Mio. Tokens; „24/7“ = 730 h/Monat. 50 € entsprechen je nach Kurs rund 55–60 US-$.

| Anbieter | Preis (Stand Nov./Dez. 2026) | Abrechnung | Erwachseneninhalte erlaubt? (Zitatstelle) | Datenschutz-Hinweis | Eignung im 50-€-Budget |
| --- | --- | --- | --- | --- | --- |
| **RunPod Pods** | Community Cloud: RTX 3090 0,22 $, RTX 4090 0,34 $, A4000 0,17 $; Secure Cloud: 3090 0,50 $, 4090 0,89 $, A4000 0,25 $ | Pro Sekunde, Prepaid-Guthaben | **Nein.** ToS §6: „Among unauthorized Content submitted to the Service includes: … pornography or graphic adult content, images, or other adult products. Postings of any unauthorized products or content may result in immediate termination of your account and a lifetime ban“ – runpod.io/legal/terms-of-service (Last Updated: March 24, 2026) | US-Anbieter; Community Cloud = Peer-to-Peer-Hosts, für die RunPod „no responsibility“ übernimmt | Ausgeschlossen (AGB); 24/7 3090 Community ≈ 160 $ ohnehin zu teuer\[4\] |
| **RunPod Serverless** | Flex: 4090 1,34 $/h, 24-GB-Klasse (3090/L4/A5000) 0,75 $/h, 16-GB-Klasse (A4000) 0,58 $/h\[5\] | Pro Sekunde Worker-Laufzeit inkl. Cold Start/Idle-Timeout\[5\] | **Nein** – dieselben ToS gelten für den gesamten „Service“ | wie oben | Ausgeschlossen (AGB)\[6\]\[7\] |
| **Vast.ai** | Marktplatz: RTX 3090 ab 0,09 $ (Median 0,20 $), RTX 4090 ab 0,27 $ (Median 0,50 $) – Abfrage 16.11.2026; andere Erhebung (13.11.2026): Floor 3090 0,14 $, 4090 0,39 $ | Prepaid-Credits, pro Sekunde, Preise setzt jeder Host selbst | **Grauzone.** Kein Pornografie-Verbot, aber Verbot Nr. 21: „knowingly post, transmit, upload, link to, send or store any content that is unlawful, racist, hateful, abusive, libelous, obscene, or discriminatory“ – vast.ai/terms (Version 1. Sept. 2026) | „consenting to have your personal data transferred to and processed in the United States“; Hosts sind „independent contractors“ mit physischem Zugriff auf die Maschine | Nur stundenweise (≈ 285 h 3090 zum Median); 24/7 ≥ 65 $ (Floor) bzw. ≈ 146 $ (Median) |
| **Featherless.ai** | Basic 10 $/Monat (Modelle ≤ 15B, 2 parallele Requests, 16K Kontext), Premium 25 $/Monat (alle Größen, 4 parallel), Scale ab 75 $/Einheit/Monat | Flatrate, unbegrenzte Tokens, Begrenzung über Parallelität; API in allen Plänen (OpenAI-kompatibel) | **Ja (nicht verboten).** ToS §3: „Models accessed via Featherless may produce content that is not suitable for minors.“ Kein Inhaltsverbot, aber Pflicht zur Einhaltung der Modell-Lizenzen; eigene Kategorie „Uncensored Models“ – featherless.ai/terms (Last updated: June 10, 2024) | US-Anbieter (Delaware); Zahlung über Stripe | **Achtung:** „Individual plans are for interactive use or proto-typing and experimentation by the purchaser“ – öffentliche App nur mit Scale (≥ 75 $) zulässig → über Budget |
| **Cloudflare Workers AI** | 0,011 $ pro 1.000 Neurons; 10.000 Neurons/Tag frei (Workers Free + Paid), Workers Paid ab 5 $/Monat | Nutzungsbasiert (Neurons) | **Nicht ausdrücklich geregelt.** Self-Serve-Agreement 2.7 verbietet nur rechtswidrige Inhalte inkl. CSAM/Menschenhandel; Modelle unterliegen eigenen Lizenzen/AUPs. Bildmodelle (Flux) haben fest eingebauten NSFW-Filter (Fehler 3030) ohne Abschaltoption | Workers AI: „Zero data retention“, „No training“ laut Cloudflare-Doku | Text-LLM preislich im Budget; Bildgenerierung für NSFW unbrauchbar\[8\]\[9\] |
| **Cloudflare CDN/Workers (Auslieferung)** | Free/Pro-Pläne; Workers Paid ab 5 $/Monat | Abo | **Ja für legale Inhalte.** Pass-through-CDN: Cloudflare „cannot remove content from the Internet that we do not host“; gehostete Inhalte (Workers, Pages, KV, R2) unterliegen der Acceptable Hosting Policy | US-Anbieter, aber EU-DPA verfügbar (nicht im Detail geprüft) | Geeignet |
| **OpenRouter** | Pay-per-Token je Provider (z. B. Qwen3-235B-A22B ≈ 0,18–0,20 $ Input / 0,54–0,60 $ Output) | Prepaid-Credits (min. 5 $ pro Kauf), Verfall nach 365 Tagen möglich | **Ja, abhängig vom Provider.** ToS (31.08.2026): Mindestalter 18; verboten ist Input, der „unlawful, or is not in compliance with the Terms of Service for the Model or Provider you are using“ ist; CSAM-Scan | Prompt-Logging nur per Opt-in; Daten gehen an den gewählten Provider (dessen Bedingungen gelten) | Gut im Budget – Provider-Routing auf zulässige Anbieter beschränken |
| **Together AI** | Qwen3-235B-A22B-fp8-tput 0,20 $/0,60 $ (futureagi.com, „Together AI, last verified Aug 6, 2026“; nicht an der Primärquelle geprüft) | Pay-per-Token | **Nein.** ToS: „…is libelous, harmful to minors, obscene, or constitutes pornography“ – together.ai/terms-of-service (Updated May 19, 2026) | US-Anbieter | Ausgeschlossen |
| **DeepInfra** | Qwen3-235B-A22B-Instruct-2507 laut DeepInfra-Preisseite 0,09 $ Input / 0,55 $ Output (Flex 0,072/0,44 $); 0,18 $/0,54 $ gelten für das ältere Basismodell (futureagi.com, „last verified Aug 6, 2026“) | Pay-per-Token | **Nicht geregelt.** ToS §11(a)(vii) verbietet nur „illegal, fraudulent, or deceptive purpose“; §18 verweist auf Modell-Lizenzen – deepinfra.com/terms (Last modified: October 15th, 2026) | US-Anbieter; DPA prüfen | Gut im Budget |
| **Novita AI** | Qwen3-235B-A22B-fp8 ≈ 0,20 $/0,80 $ (Aggregator) | Pay-per-Token | **Nein.** AUP §5: „(7) Is sexually explicit.“ – novita.ai/legal/acceptable-use-policy (Effective: August 5, 2026) | – | Ausgeschlossen\[1\]\[10\] |
| **Hyperbolic** | Keine verlässliche aktuelle Angabe gefunden | – | **Grauzone.** ToS §7: Verbot von Inhalten, die „…tortious, obscene, offensive, or profane“ sind; „sexually explicit“/„pornographic“ nicht erwähnt – hyperbolic.ai/terms (Last Updated: March 24, 2025) | – | Unklar |
| **SaladCloud** | RTX 4090 ab 0,16 $/h („SaladCloud, lowest priority, interruptible“, gpurentalprices.com, 2.12.2026); RTX 3090 nicht verifiziert | Prepaid; Credits verfallen nach 12 Monaten | **Ja (vorgesehen).** ToS §6(11) verbietet nur rechtswidrige Zwecke inkl. CSAM/Menschenhandel; Support-Seite für Hosts: „Some SaladCloud customers run jobs that generate images, text or video of an adult nature, and you can opt in or out“ – salad.com/terms/saladcloud (29.09.2026) | **Kritisch:** Workloads laufen auf privaten Consumer-PCs Dritter | Stundenweise möglich; Datenschutz-Risiko hoch |
| **TensorDock** | RTX 4090 ab 0,35 $/h on-demand (variiert je Host; laut gpurentalprices.com, 2.12.2026, das günstigste On-Demand-Angebot am Markt, typischer Anbieterpreis 0,72 $), Spot ab 0,20 $/h; 3090 nicht verifiziert | Pro Sekunde (Drittquelle), 5 $ Mindesteinzahlung | **Ja (nicht verboten).** AUP §2 verbietet nur Missbrauchsdarstellungen Minderjähriger und „revenge/nonconsensual pornography“ – docs.tensordock.com AUP (27.06.2024) | Marktplatz-Hosts weltweit, Standort wählbar | ≈ 160 h/Monat 4090; 24/7 laut inferencehub.org „about $255 per GPU per month“ (Stand 18.10.2026, nur GPU, vCPU/RAM/Storage extra) – zu teuer |
| **Hetzner (GEX44 / eigener Server)** | GEX44 (RTX 4000 SFF Ada, 20 GB): laut CloudTally (5.4.2026) aktuell 252,64 €/Monat und 314,16 € Setup brutto (≈ 212 € bzw. 264 € netto), nachdem Hetzner im Februar 2026 die Setup-Gebühren erhöht hat; die oft zitierten 184 €/79 € stammen aus der Pressemitteilung vom 4. März 2024 | Monatlich | **Nein.** AGB 8.2: „This includes in particular, but is not limited to, pornographic or obscene material…“; Shop-AGB 6.2: „Das Hinterlegen von erotischen, pornografischen … Inhalten ist unzulässig.“ | DSGVO-konform, Rechenzentren in DE/FI | Ausgeschlossen (AGB und Preis) |

## Details je Prüfpunkt

### 1. RunPod (Pods und Serverless)

- **Bestätigt:** Die ToS verbieten Pornografie. Abschnitt 6 („User Representations“) der Terms of Service (Last Updated: March 24, 2026) nennt als unzulässige Inhalte u. a. „pornography or graphic adult content, images, or other adult products“ und droht „immediate termination of your account and a lifetime ban“ an. Abschnitt 7 ergänzt, dass „Your Content is not obscene, lewd, lascivious, filthy, violent … (as determined by us)“ sein darf. Die ToS gelten für den gesamten „Service“, also für Pods wie Serverless gleichermaßen.
- **Einordnung:** RunPod schreibt zugleich, es werde „not actively monitor Content“ – faktisch wird also selten kontrolliert, vertraglich ist das Projekt aber ein klarer Verstoß. Für ein Projekt mit Betreiberhaftung in der EU ist „wird schon nicht auffallen“ keine tragfähige Grundlage.
- **Widerspruch Sekundärquelle:** Der Blogbeitrag von cling-ai.com behauptet, RunPods Terms „do not appear to publish a simple ‚NSFW allowed‘ or ‚NSFW banned‘ sentence“.\[11\] Das ist durch die Primärquelle widerlegt. Der Beitrag stammt zudem von einem Anbieter, der eigene NSFW-Generierung als „Alternative“ bewirbt (Interessenkonflikt).\[11\] Die RunPod-Anbieterseite der zweiten Sekundärquelle (gpurentalprices.com) war nicht abrufbar; deren RTX-4090-Seite (Stand 2.12.2026) bestätigt jedoch RunPod Secure Cloud 4090 mit 0,89 $ und „Serverless $1.34 RunPod, per second“, und die übrigen Preise wurden mit mehreren anderen Erhebungen abgeglichen.
- **Preise:** Community Cloud RTX 3090 0,22 $/h, RTX 4090 0,34 $/h, A4000 0,17 $/h; Secure Cloud 0,50 $ / 0,89 $ / 0,25 $ (Erhebung gpueconomy.com, 19.11.2026; identisch bei mehreren anderen Quellen).\[4\]\[12\] Serverless Flex: 4090 1,34 $/h (bestätigt von gpurentalprices.com, 2.12.2026: „Serverless $1.34 RunPod, per second“), 24-GB-Klasse 0,75 $/h, 16-GB-Klasse 0,58 $/h. Ältere Seiten nennen für Serverless 4090 noch 1,10–1,12 $/h – veraltet.\[13\]\[14\]

### 2. Vast.ai

- **Inhaltsregeln:** Die Terms of Use (Version Date: September 1, 2026) enthalten **kein** ausdrückliches Pornografie-Verbot, verbieten aber unter „Prohibited Activities“ Nr. 21 das wissentliche Speichern oder Übertragen von Inhalten, die „unlawful … obscene“ sind. „Obscene“ ist im US-Recht ein enger Rechtsbegriff, wird in AGB aber oft weit ausgelegt; zudem behält sich Vast vor, Konten „FOR ANY REASON OR FOR NO REASON AT ALL“ zu sperren. Ergebnis: Grauzone, keine ausdrückliche Erlaubnis – nach Ihrem Kriterium („nur wenn ausdrücklich erlaubt“) nicht geeignet.
- **Datenschutz:** Vast vermittelt Hardware unabhängiger Hosts („All Providers are independent contractors“). Mit der Nutzung willigt man ein, dass personenbezogene Daten „transferred to and processed in the United States“ werden. Auf Community-Hosts hat der Host physischen Zugriff auf Maschine und Datenträger; Chatverläufe eines Erwachsenen-Rollenspiels sollten dort nicht unverschlüsselt liegen.
- **Preise und Widersprüche:** markaicode.com (16.11.2026): RTX 3090 ab 0,09 $ (Median 0,20 $), RTX 4090 ab 0,27 $ (Median 0,50 $).\[15\] gpueconomy.com (13.11.2026): Floor 3090 0,14 $ (aus einem 4-GPU-Knoten heruntergerechnet), 4090 0,39 $.\[16\] Die Abweichungen sind marktbedingt – Vast hat keine feste Preisliste, jeder Host setzt seinen Preis.\[17\] Für Planungen sollte der **Median**, nicht der Floor angesetzt werden.

### 3. Featherless.ai

- **Tarife:** Basic 10 $/Monat (Modelle bis 15B, 2 parallele Requests, 16K Kontext), Premium 25 $/Monat (alle Modellgrößen, 4 parallele Requests), Scale ab 75 $ pro Einheit/Monat; alle mit unbegrenzten Tokens.\[18\]\[19\]\[20\] „Mit/ohne API“ ist kein Tarifmerkmal – die OpenAI-kompatible API ist in allen Plänen enthalten.\[21\] Eine Sekundärquelle (Plans-Seite, Stand 7.5.2026) nennt zusätzlich tokenbasierte Business-Zugänge ab 25 $/Einheit; das konnte nicht an der Primärquelle verifiziert werden.\[22\]
- **Inhaltsregeln:** Die ToS (Last updated: June 10, 2024) enthalten kein Inhaltsverbot für Erwachseneninhalte, sondern den Hinweis „Models accessed via Featherless may produce content that is not suitable for minors.“ Featherless führt eigene Modell-Kategorien „Uncensored Models“, „Abliterated Models“ und „LLMs for Roleplay“. Nutzer müssen Modell-Lizenzen und „policies of third-party providers“ einhalten.
- **Entscheidender Haken:** „Individual plans are for interactive use or proto-typing and experimentation by the purchaser. Persons making use of individual plans for other purposes will have their plan terminated“. Nur Scale-Pläne „may be used in arbitrary applications, including inference resale“. Ein öffentliches Rollenspiel mit fremden Spielern braucht also Scale (≥ 75 $) – über Budget. Basic/Premium taugen nur für Ihre eigene Entwicklung und Tests.
- **Unklar:** Im Footer verlinkt Featherless „Terms of Service“ inzwischen auf trust.featherless.ai; ob dort eine neuere Fassung gilt, ließ sich nicht prüfen.

### 4. Cloudflare (Workers AI, CDN, Workers)

- **Inhaltsfilter Text-LLMs:** Für Text-Modelle ist kein fest eingebauter Filter dokumentiert. Moderation gibt es optional über „Guardrails“ im AI Gateway (Llama Guard 3 8B mit Kategorie „S12 Sexual Content“) bzw. Firewall for AI – beides opt-in.\[23\]\[24\] Das Verhalten hängt ansonsten vom jeweiligen Modell ab.
- **Inhaltsfilter Bildmodelle:** Die Flux-Modelle haben einen fest aktiven NSFW-Filter (Fehler „3030: Input prompt contains NSFW content“), der laut offenem GitHub-Issue (Mai 2026) sogar harmlose Prompts wie „hamburger“ blockiert und nicht abschaltbar ist.\[25\]\[26\] Für Erwachsenen-Bildinhalte ist Workers AI damit unbrauchbar.
- **Bedingungen Workers AI:** Cloudflare verweist darauf, dass die Modelle „may be subject to open source, acceptable use policies, or other license terms between you and the model provider“.\[27\] Bei Qwen-Modellen (Apache 2.0) entstehen daraus keine Inhaltsbeschränkungen; bei Llama-Modellen gilt Metas AUP (nicht im Detail geprüft). Datenschutz: „Zero data retention“ für Standard-Inferenz und „No training“ auf Kundendaten.\[27\]
- **Preis:** 0,011 $ pro 1.000 Neurons, 10.000 Neurons/Tag kostenlos (Free- und Paid-Plan); darüber Workers Paid ab 5 $/Monat.\[8\]\[9\]\[28\]
- **Reine Auslieferung legaler Erwachseneninhalte:** Das Self-Serve Subscription Agreement (Abschnitt 2.7) verbietet Inhalte, die Rechte verletzen „or that are otherwise unlawful“, sowie illegale Aktivitäten „including disseminating, promoting or facilitating child sexual abuse material or engaging in human trafficking“ – eine Kategorie „legale Erwachseneninhalte“ wird nicht verboten.\[29\]\[30\] (Hinweis: Der Wortlaut von 2.7 stammt aus einem Archiv-Mirror; die Enterprise-Bedingungen verbieten zusätzlich „obscene“ Material, betreffen Sie als Self-Serve-Kunde aber nicht.)\[31\] Für Pass-through-CDN gilt laut Cloudflares Abuse-Policy: „Cloudflare does not host content through those services, and we cannot remove content from the Internet that we do not host.“\[32\] Für gehostete Inhalte (Workers, Pages, Workers KV, Images, Stream) gilt dagegen die Acceptable Hosting Policy; hier kann Cloudflare Inhalte entfernen, die es für „illegal, harmful, or violates the rights of others“ hält.\[32\]\[33\] Zusätzlich: Video und unverhältnismäßig viele große Dateien dürfen auf Free/Pro/Business nicht über das CDN laufen – für ein Text-Rollenspiel irrelevant.\[34\]
- **Konsequenz für carpu.eu:** Den Chat-Text und die App-Logik auf dem eigenen Origin halten, Cloudflare als Proxy/CDN/Tunnel davor; Workers nur für zustandslose Edge-Logik (Routing, Auth-Checks) nutzen, keine Rollenspiel-Inhalte in KV/R2/D1 speichern.

### 5. Weitere Alternativen

- **OpenRouter:** ToS (Last Updated: August 31, 2026) verlangen ein Mindestalter von 18 Jahren\[35\] und verbieten Inputs, die „unlawful, or is not in compliance with the Terms of Service for the Model or Provider you are using“ sind. Es gibt kein pauschales NSFW-Verbot; maßgeblich ist der jeweilige Provider (OpenRouter markiert moderierte Provider mit „is_moderated“).\[36\] Die Blog-Aussage von requesty.ai, OpenRouter „disallowing NSFW content“, wird durch die Primärquelle nicht gestützt.\[37\] Integration in eigene Produkte ist vorgesehen (§5.1 nennt „your customers (to the extent you incorporate the Service into your own products and services)“), verboten ist aber „reselling API access to Models“. Empfehlung: Provider-Routing auf Anbieter ohne Inhaltsverbot festlegen.
- **Together AI:** Verbietet Material, das „obscene, or constitutes pornography“ ist (ToS, 19.05.2026).\[2\] Ausgeschlossen. (Zitat aus dem Suchauszug der Primärseite; der Volltext brach beim Abruf vorher ab.)
- **DeepInfra:** Keine Regelung zu sexuellen Inhalten; nur Verbot illegaler, betrügerischer oder rechteverletzender Nutzung sowie „High-Risk Use“ (ToS, 15.10.2026). Nicht ausdrücklich erlaubt, aber auch nicht verboten. Laut DeepInfra-Preisseite (deepinfra.com/pricing, nur im Suchauszug gesehen) kostet „Qwen3-235B-A22B-Instruct-2507 | 256k | $0.09 | $0.55“ pro 1 Mio. Tokens (Flex 0,072/0,44 $); das ältere Basismodell liegt bei 0,18 $/0,54 $ (futureagi.com, „last verified Aug 6, 2026“).
- **Novita AI:** AUP §5 (gültig ab 05.08.2026) verbietet Inhalte, die „(7) Is sexually explicit“ sind.\[1\] Ausgeschlossen – entgegen gelegentlicher Einordnung als „NSFW-freundlich“.
- **Hyperbolic:** Nur „obscene“-Verbot (ToS vom 24.03.2025); Preise nicht verifizierbar. Grauzone.
- **SaladCloud:** Kein Inhaltsverbot außer rechtswidrigen Zwecken; Hosts („Chefs“) können Adult-Workloads per Opt-in annehmen, in Ländern mit Verbot werden sie automatisch deaktiviert.\[3\] Das ist die ausdrücklichste „Erlaubnis“ im Feld – aber die Workloads laufen auf privaten Gaming-PCs Dritter, was bei intimen Chatinhalten datenschutzrechtlich heikel ist. Eine RTX 4090 kostet laut gpurentalprices.com (2.12.2026) ab 0,16 $/h („SaladCloud, lowest priority, interruptible“); der 3090-Stundenpreis konnte nicht verifiziert werden.
- **TensorDock:** AUP verbietet nur Missbrauchsdarstellungen Minderjähriger und „revenge/nonconsensual pornography“; legale Erwachseneninhalte sind nicht verboten. RTX 4090 ab 0,35 $/h on-demand.\[38\]\[39\]
- **Hetzner:** AGB 8.2 nennen „pornographic or obscene material“ ausdrücklich als unzulässig;\[40\] die deutschsprachigen Shop-AGB formulieren „Das Hinterlegen von erotischen, pornografischen … Inhalten ist unzulässig.“\[41\] Das betrifft jeden Hetzner-Server (Cloud, dediziert, GPU), nicht nur GEX44. Zusätzlich liegt der GEX44 laut CloudTally (5.4.2026) inzwischen bei 252,64 €/Monat brutto (≈ 212 € netto) plus 314,16 € Setup – weit über Budget.

### 6. Lizenz Qwen3

- **Bestätigt:** Die offenen Qwen3-Gewichte (0,6B–32B dense, 30B-A3B und 235B-A22B MoE) stehen unter Apache 2.0; jedes Hugging-Face-Repository enthält die LICENSE-Datei.\[42\]\[43\] Apache 2.0 ist eine reine Urheber-/Patentlizenz: Bedingungen sind Lizenz- und Copyright-Hinweise bei Weitergabe, Kennzeichnung von Änderungen und der Patent-Rückfall bei Patentklagen. Eine Acceptable-Use-Policy oder inhaltliche Nutzungsbeschränkungen enthält sie nicht – anders als z. B. die Llama-Lizenz mit Metas AUP.
- **Einschränkungen in der Praxis:** (a) Nicht jede neuere Qwen-Generation ist Apache 2.0 – z. B. trägt Qwen3.8-2.4T-A95B eine eigene „Qwen3.8-Max License“; immer die LICENSE des konkreten Checkpoints prüfen.\[44\] (b) Community-Finetunes („uncensored“, „abliterated“, Roleplay-Merges) können andere Lizenzen tragen. (c) Die Lizenz ersetzt keine gesetzlichen Pflichten (JMStV, StGB, DSGVO, AI Act-Transparenzpflichten).
- **Hardware:** Qwen3-14B passt als Q4_K_M-GGUF (≈ 9 GB) auf eine 12–16-GB-GPU; nativer Kontext 32.768 Tokens, mit YaRN 131.072.\[45\]

### 7. Rechtlicher Rahmen (Überblick, keine Rechtsberatung)

- **§ 4 Abs. 2 JMStV:** Angebote, die „in sonstiger Weise pornografisch“ sind, sind unzulässig; „In Telemedien sind Angebote abweichend von Satz 1 zulässig, wenn von Seiten des Anbieters sichergestellt ist, dass sie nur Erwachsenen zugänglich gemacht werden (geschlossene Benutzergruppe).“\[46\] Parallel stellt § 184 StGB das Zugänglichmachen pornografischer Inhalte an unter 18-Jährige unter Strafe.\[47\] Das gilt auch für KI-generierte Texte, sofern sie die Pornografie-Schwelle erreichen.
- **Anforderungen der KJM:** Zwei verbundene Schritte – erstens eine Volljährigkeitsprüfung „über persönlichen Kontakt“ (Identifizierung, heute meist per Video-/Biometrie-Ident oder bewerteter Teillösung), zweitens eine Authentifizierung beim einzelnen Nutzungsvorgang.\[48\] Einfache Angaben wie Personalausweisnummer, Adresse oder Bankverbindung genügen nicht.\[47\] Ein formales Anerkennungsverfahren gibt es nicht; die KJM bewertet eingereichte Konzepte (Gesamt- oder Teillösungen), die Verantwortung bleibt beim Anbieter.\[49\]\[50\]
- **Absolute Grenzen:** Darstellungen Minderjähriger in sexualisiertem Kontext sind auch virtuell und auch in geschlossenen Benutzergruppen unzulässig.\[51\] Die Jugendschutzrichtlinien der Landesmedienanstalten stellen ausdrücklich auch auf das „durch die Darstellung vermittelte Alter“ ab: „Eine wahrheitswidrige Bezeichnung als Volljährige/r schließt die Erfüllung des Tatbestands nicht aus.“\[52\] Für das Projekt heißt das: Altersangaben der Figuren reichen nicht – Prompts und Ausgaben müssen auf jugendlich wirkende Darstellung gefiltert werden (Systemprompt plus Klassifikator plus Missbrauchsmeldung).
- **Weitere Pflichten (zu prüfen):** Jugendschutzbeauftragter nach § 7 JMStV für geschäftsmäßige Anbieter; Impressum; DSGVO – Chatinhalte können Daten zum Sexualleben (Art. 9 DSGVO, besondere Kategorie) offenbaren, daher Datenminimierung, Verschlüsselung, AV-Verträge und keine Übermittlung an Drittland-Anbieter ohne Rechtsgrundlage.

## Recommendations

1. **Primärpfad – Selbstbetrieb:** Qwen3-14B (oder 30B-A3B) quantisiert auf eigener Hardware (z. B. gebrauchte RTX 3090 mit 24 GB) mit llama.cpp/vLLM; Auslieferung über Cloudflare Tunnel und CDN auf carpu.eu. Laufende Kosten sind im Wesentlichen Strom und Cloudflare (0–5 $/Monat); Rechtssicherheit gegenüber Hostern maximal, weil kein Dritter Inhalte hostet. Nicht bei Hetzner (AGB-Verbot) – falls ein gemieteter CPU-/Origin-Server nötig ist, vorher schriftliche Bestätigung eines EU-Hosters einholen, dass legale, altersverifizierte Erwachseneninhalte zulässig sind.
2. **Fallback/Lastspitzen – Pay-per-Token:** DeepInfra (keine Inhaltsregel, Qwen3-235B-A22B-Instruct-2507 laut DeepInfra-Preisseite 0,09 $ Input / 0,55 $ Output pro 1 Mio. Tokens) oder OpenRouter mit Provider-Whitelist. Mit 50 € lassen sich rechnerisch Dutzende Millionen Output-Tokens bezahlen – deutlich mehr als eine 24/7-GPU. Vorher schriftlich beim Anbieter bestätigen lassen und DPA/Standardvertragsklauseln abschließen.
3. **GPU-Miete nur stundenweise und nur bei erlaubenden Anbietern:** TensorDock (AUP erlaubt) oder SaladCloud (Adult-Opt-in, aber Consumer-Hosts). RunPod, Together AI, Novita und Hetzner streichen; Vast.ai und Hyperbolic nur nach schriftlicher Freigabe.
4. **Featherless** nur für eigene Entwicklung/Tests (Basic/Premium), nicht für den öffentlichen Betrieb.
5. **Compliance vor Launch:** KJM-konformes AV-System (zweistufig), Jugendschutzbeauftragten klären, Moderationsschicht gegen minderjährig wirkende Figuren, Datenschutz-Folgenabschätzung wegen Art.-9-Daten.

## Abgleich mit der Vorrecherche

**Bestätigt**

- RunPod-ToS verbieten Pornografie/Erwachseneninhalte (für Pods und Serverless).
- RunPod-Preise: 3090 0,22 $ / 4090 0,34 $ / A4000 0,17 $ (Community), 0,50 $ / 0,89 $ / 0,25 $ (Secure).\[4\]
- Qwen3 steht unter Apache 2.0 ohne inhaltliche Nutzungsbeschränkungen.
- Cloudflare-CDN/Proxy-Auslieferung legaler Erwachseneninhalte ist nach den Self-Serve-Bedingungen nicht verboten.
- Featherless verbietet Erwachseneninhalte nicht und bietet Flatrate-Tarife (10/25/75 $).
- TensorDock und SaladCloud verbieten legale Erwachseneninhalte nicht.\[3\]

**Korrigiert**

- cling-ai.com („keine klare NSFW-Regel bei RunPod“) – falsch; die ToS enthalten ein ausdrückliches Verbot.
- Hetzner als „eigener Server“ – unzulässig laut AGB 8.2 / Shop-AGB 6.2; GEX44 zudem laut CloudTally (5.4.2026) 252,64 €/Monat brutto statt der oft zitierten 184 € – weit über Budget.
- Featherless Basic/Premium sind nicht für öffentliche Apps zulässig; erst Scale (≥ 75 $) erlaubt beliebige Anwendungen.
- Together AI und Novita AI erlauben Erwachseneninhalte nicht.\[1\]\[2\]
- OpenRouter verbietet NSFW nicht pauschal (anders als von requesty.ai behauptet); es gelten die Provider-Bedingungen.
- Cloudflare Workers AI ist für Bildgenerierung mit NSFW-Bezug wegen des nicht abschaltbaren Filters ungeeignet.

**Unklar / widersprüchlich**

- Vast.ai und Hyperbolic: nur „obscene“-Verbot – Auslegung offen, keine ausdrückliche Erlaubnis.
- Vast.ai-Preise: Floor 0,09 $ vs. 0,14 $ (3090) bzw. 0,27 $ vs. 0,39 $ (4090) je nach Erhebungstag; die RunPod-Anbieterseite von gpurentalprices.com war nicht abrufbar, die RTX-4090-Seite (2.12.2026) bestätigt aber die RunPod- und TensorDock-Werte.
- Hetzner GEX44: Der Widerspruch ist aufgelöst – 184 €/79 € stammen aus der Pressemitteilung vom 4. März 2024; aktuell laut CloudTally (5.4.2026) 252,64 €/Monat und 314,16 € Setup brutto (≈ 212 €/264 € netto) nach Hetzners Erhöhung der Setup-Gebühren im Februar 2026.
- Qwen3-Tokenpreise bei Together und Novita stammen aus Aggregatoren; der DeepInfra-Wert (0,09 $/0,55 $ für Instruct-2507) ist nur aus dem Suchauszug der Preisseite belegt, und die Aggregatorwerte für das ältere Basismodell weichen leicht voneinander ab.
- Featherless: ob unter trust.featherless.ai neuere Bedingungen gelten; Preise für Business-Tokenzugänge.
- SaladCloud-RTX-3090- und Hyperbolic-Stundenpreise sowie TensorDock-3090-Preis nicht verifiziert (SaladCloud-4090: ab 0,16 $/h laut gpurentalprices.com, 2.12.2026).

## Caveats

- Preise auf GPU-Marktplätzen schwanken täglich; alle Angaben sind Momentaufnahmen aus November 2026 und vor Buchung im jeweiligen Deploy-Dialog zu prüfen.
- AGB können sich jederzeit ändern (RunPod, Vast.ai, OpenRouter und Featherless behalten sich das ausdrücklich vor). Bei Anbietern ohne ausdrückliche Regel ist eine schriftliche Bestätigung des Supports der einzig belastbare Nachweis.
- Mehrere Preisangaben stammen aus Vergleichsportalen statt Primärquellen; einige Vergleichsportale haben eigene kommerzielle Interessen (z. B. Bewerbung eigener NSFW-Dienste).
- Dieser Überblick ersetzt keine Rechtsberatung; insbesondere die Einstufung KI-generierter Texte als „pornografisch“ und die Wahl des AV-Systems sollten mit einer auf Jugendmedienschutz spezialisierten Kanzlei oder einer Einrichtung der Freiwilligen Selbstkontrolle (z. B. FSM) abgestimmt werden.

## Sources

1. [novita ai acceptable use policy](https://novita.ai/legal/acceptable-use-policy)
2. [Terms of Service](https://www.together.ai/terms-of-service)
3. [Adult Workload Preferences](https://support.salad.com/guides/getting-jobs/workload-preferences/)
4. [RunPod GPU pricing per hour — November 2026](https://gpueconomy.com/providers/runpod)
5. [Runpod Review (2026): Pricing & Alternatives](https://www.stork.ai/en/runpod)
6. [RunPod Pricing 2026: GPU, Serverless & Storage Costs](https://freakyjolly.com/runpod-pricing/)
7. [Runpod GPU Pricing & Review (2026) - Cloud GPU Provider Analysis](https://gpus.io/en/providers/runpod)
8. [Cloudflare](https://developers.cloudflare.com/workers-ai/platform/pricing/index.md)
9. [Cloudflare Workers AI Free Tier 2026: Limits, Pricing & What Changed](https://agentdeals.dev/vendor/cloudflare-workers-ai)
10. [Qwen3 235 B A22 B Pricing & Specs](https://cloudprice.net/models/hyperbolic/Qwen/Qwen3-235B-A22B)
11. [RunPod NSFW Policy 2026: Is Adult AI Content Allowed?](https://cling-ai.com/blog/runpod-nsfw-policy-adult-content-allowed-2026)
12. [RunPod Pricing Explained (2026): GPU Prices, Serverless, Storage and Hidden Costs](https://neroengine.com/runpod-pricing)
13. [Runpod GPU pricing: A complete breakdown and platform comparison](https://northflank.com/blog/runpod-gpu-pricing)
14. [RunPod Pricing 2026: Plans & Cost Analysis - RunPod](https://checkthat.ai/brands/runpod/pricing)
15. [Vast.ai Pricing (November 2026): H100 From $1.73/hr, RTX 4090 From $0.27, and Why the Median Matters](https://markaicode.com/pricing/vast-ai-pricing/)
16. [Vast.ai GPU pricing per hour — November 2026](https://gpueconomy.com/providers/vast-ai)
17. [Vast.ai Pricing](https://www.usagepricing.com/blueprint/vast-ai)
18. [Featherless AI - One API Key, 40,000+ Open Models, No Servers](https://yespress.io/featherless-ai)
19. [Featherless LLM - Review, Features & Pricing](https://www.toolmesh.ai/tools/featherless-llm)
20. [Featherless.ai](https://completeaitraining.com/ai-tools/featherless-ai/)
21. [Running Open Source LLMs in Popular AI Clients with Featherless: A Complete Guide - Featherless](https://featherless.ai/blog/running-open-source-llms-in-popular-ai-clients-with-featherless-a-complete-guide)
22. [Featherless AI: Serverless Open Models](https://www.anygen.io/showcase/featherless/index.html)
23. [Usage considerations · Cloudflare AI Gateway docs](https://developers.cloudflare.com/ai-gateway/features/guardrails/usage-considerations/)
24. [Block unsafe prompts targeting your LLM endpoints with Firewall for AI](https://blog.cloudflare.com/block-unsafe-llm-prompts-with-firewall-for-ai)
25. [Workers AI: need opt-out for NSFW content filter on image generation models · Issue #13970 · cloudflare/workers-sdk · GitHub](https://github.com/cloudflare/workers-sdk/issues/13970)
26. [Workers AI: need opt-out for NSFW content filter on image generation models · Issue #58 · cloudflare/developer-platform · GitHub](https://github.com/cloudflare/developer-platform/issues/58)
27. [Your Data and Workers AI · Cloudflare Workers AI docs](https://developers.cloudflare.com/workers-ai/privacy/)
28. [Cloudflare Workers AI: 10,000 Free Neurons a Day, Then $0.011 - DEV Community](https://dev.to/sungwoo_lee_e0f26be4a29fd/cloudflare-workers-ai-10000-free-neurons-a-day-then-0011-4d93)
29. [markdowndiff-demo/data/diffs/Cloudflare/Terms of Service](https://autoritedelaconcurrence.github.io/markdowndiff-demo/data/diffs/Cloudflare/Terms%20of%20Service.html)
30. [Cloudflare for Adult Sites: What the Terms Allow - TubePress](https://tubepress.io/guides/cloudflare-for-adult-sites)
31. [ENTERPRISE SUBSCRIPTION TERMS OF SERVICE](https://www.cloudflare.com/enterpriseterms/)
32. [Abuse approach - Cloudflare](https://www.cloudflare.com/trust-hub/abuse-approach/)
33. [Cloudflare's abuse policies & approach - Software News - Nsane Forums](https://nsaneforums.com/news/software-news/cloudflares-abuse-policies-approach-r8102/)
34. [Service-Specific Terms](https://www.cloudflare.com/en-au/service-specific-terms-application-services)
35. [Terms of Service](https://openrouter.ai/terms)
36. [OpenRouter — Grokipedia](https://grokipedia.com/page/OpenRouter)
37. [The Ultimate Choice for Connecting to All Models](https://www.requesty.ai/blog/the-ultimate-choice-for-connecting-to-all-models)
38. [TensorDock — Easy & Affordable Cloud GPUs](https://www.tensordock.com/)
39. [TensorDock](https://www.alt-cloud.org/tensordock/)
40. [Terms and Conditions Version 2.0.0 / Last updated 27 October 2021 1. General -](https://www.hetzner.com/assets/Uploads/downloads/AGB-en.pdf)
41. [AGB - Hetzner Shop](https://shop.hetzner.com/de/c/agb_1/)
42. [Qwen 3 License: Apache 2.0 Commercial-Use Guide](https://www.bearplex.com/ai/qwen-3)
43. [Is Qwen Free? Pricing, Models & API Tiers Explained](https://techjacksolutions.com/ai-tools/qwen/qwen-pricing/)
44. [Is Qwen Open Source? Model Licenses & Commercial Use](https://try-qwen-ai.com/models/qwen-open-weight-models-licenses/)
45. [Run Qwen3-14B Locally](https://atomic.chat/models/qwen3-14b)
46. [§ 4 JMStV](https://lxgesetze.de/jmstv/4)
47. [Wegen Jugendschutz: Pornos nur nach Ausweiskontrolle?](https://www.dr-datenschutz.de/wegen-jugendschutz-pornos-nur-nach-ausweiskontrolle/)
48. [BLM/Programm Juli 2005 Inhalt 1 Kommission für Jugendmedienschutz (KJM) 1.1](https://www.blm.de/files/pdf1/jugendschutzbericht_01_2005.pdf)
49. [Unzulässige Inhalte](https://www.kjm-online.de/themen/technischer-jugendmedienschutz/unzulaessige-inhalte/)
50. [1/11 Vorbemerkung](https://doerre.com/jugendschutz/20140910-KJM-AVS-Raster.pdf)
51. [Amtliche Begründung zum Jugendmedienschutz-Staatsvertrag](https://www.kjm-online.de/fileadmin/user_upload/Rechtsgrundlagen/Gesetze_Staatsvertraege/JMStV_Archiv/Amtliche_Begru__ndung_zum_JMStV.pdf)
52. [Kjm-online](https://www.kjm-online.de/fileadmin/user_upload/Rechtsgrundlagen/Richtlinien/Jugendschutzrichtlinien_JuschRiLi_der_Landesmedienanstalten.pdf)