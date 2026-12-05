# Carpuncle-App: Plan und Prototyp (30.11.2026)

Auftrag: LANA-20261130-CARPUNCLE-APP · R1 (lokal, umkehrbar) · Claude-Sitzung, nicht Steuerzentrale, kein Master-Write.

## Ergebnis

- Eine installierbare Web-App (PWA) mit drei getrennten Bereichen: Status (liest carpuncle-hub-status v1), Lana (Chat mit dem eigenen Modell über eine OpenAI-kompatible Adresse, ohne Ersatzantwort und ohne bezahlten Fallback), Spiel (nur Anzeige bis zur Entscheidung B13).
- Plattformen: Windows ab sofort lokal über 127.0.0.1; Android und Web erst mit HTTPS-Adresse (Worker mit statischen Dateien, davor Cloudflare Access). Kein Cloudflare Tunnel.
- Plan als privates Dokument „Carpuncle-App – Plan für Web, Android und Windows“ (Docs-Artefakt, 30.11.).
- Prototyp: `exports\carpuncle-app-20261130` (13 Dateien, Hash-Readback PASS; Bilddateien mit eingebetteten C2PA-Herkunftsdaten).

## Lesart

Thomas' Antworten nannten keine einzelne App; als Plattform wählte er Web, Android und Windows. Daraus wurde eine App mit allen drei Projektteilen. USER_SPECIFIED nur für die Plattformen.

## Tests 30.11. (Linux, Chrome headless)

- PASS: Status lädt (34 Einträge), Lana ohne Adresse „nicht verbunden“, Anfrageformat gegen eine lokale Attrappe (keine Modellantwort), ehrliche Fehlermeldung bei Ausfall, Service Worker aktiv, keine Installationsfehler in Chrome, MIME-Typen über serve.py.
- NOT_RUN: Start auf carpuncle-pc, Parser-Check von Start-CarpuncleApp.ps1, echte Modellantwort über die App.

## Phasen

1. Prototyp lokal (erledigt). 2. Status live (R1/R2). 3. Hosting über HTTPS mit Access (R3). 4. Lana-Chat live über das Gateway, ohne Tunnel (R3). 5. Spiel V0.1 nach B13 (R2). 6. Optional eigene Pakete (APK/MSIX).

## Offen (Entscheidung Thomas)

Bereiche (alle drei oder einer) · Spielbasis V0.1 (B13) · Adresse der App und Access-Regel · Weg vom Gateway zum Modell ohne Tunnel, SSH-Weiterleitungen (B1) · CPU-Modell dulden (B10) · Name der App.

status=PROTOTYPE_READY | changes_applied=false (nur neue Dateien in exports) | dry_run=n/a | readback=Hash | secrets_printed=false
