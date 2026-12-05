# SSH- und API-Zugang für Lana KI

[2026-12-01] - Für Administration und Prüfungen ist der erste Schritt immer `ssh carpuncle-laptop`. Alle weiteren SSH-Verbindungen starten auf `carpuncle-laptop`. Je nach Ziel wird dort genau einer der folgenden Befehle ausgeführt.

| Ziel | Befehl auf dem Laptop |
| --- | --- |
| PC | `ssh carpuncle-pc` |
| Pixel | `ssh carpuncle-pixel` |
| VPS | `ssh carpuncle-vps` |
| Server | `ssh carpuncle-server` |
| Cloud mit Lana Core | `ssh carpuncle-cloud` |

Die fünf Ziele sind unabhängig voneinander. Die Adresse `127.0.0.1` für Lana Core auf Port 8030 und für den Modellserver auf Port 8080 bezieht sich bei der Cloud-Prüfung auf `carpuncle-cloud`.

[2026-12-01] - Die Zugangsdaten für die globale API liegen auf `carpuncle-pc` im zentralen ENV-Ordner `C:\Carpuncle Cloud\Lana KI\env`. Für einen autorisierten API-Aufruf die passende vorhandene ENV-Konfiguration verwenden. Zugangswerte bleiben aus Chat, Logs und Versionsverwaltung heraus. Für `cf-action` gilt weiterhin die Entscheidung für ein begrenztes API-Token und eine serverseitige Freigabe.
