# car.sahli.com

Mobile Web-App: Kontrollschild fotografieren → Kanton erkennen → offizielle Halterauskunft öffnen.

## Aufbau

| Datei | Zweck |
|---|---|
| `index.html`, `app.js`, `styles.css` | Oberfläche |
| `cantons.js` | Kantone + Links zur offiziellen Halterauskunft (ohne Link → Websuche) |
| `vendor/tesseract/` | Texterkennung (Tesseract.js), läuft komplett im Browser – das Foto verlässt das Handy nicht |

## Deployment bei Hostpoint

1. **Subdomain anlegen:** Hostpoint Control Panel → *Domains* → `sahli.com` → *Subdomain hinzufügen* → `car`, Zielverzeichnis z.B. `~/www/car.sahli.com`.
2. **SSL aktivieren:** Bei der Subdomain das kostenlose Let's-Encrypt-Zertifikat einschalten (für die Kamera unter Safari nötig: nur über HTTPS).
3. **Dateien hochladen** (SFTP, z.B. mit Cyberduck/FileZilla): den gesamten Inhalt dieses `car/`-Ordners ins Zielverzeichnis.
4. Auf dem iPhone `https://car.sahli.com` in Safari öffnen → Teilen → *Zum Home-Bildschirm*.

## Hinweise

- Die Halterabfrage selbst ist bewusst **nicht automatisiert**: Die Kantone verlangen Registrierung/Gebühr (meist ca. CHF 1), verbieten automatisiertes Abfragen, und Halter können ihre Daten sperren lassen. Die App öffnet die offizielle Seite und kopiert die Nummer in die Zwischenablage.
- Kantonslinks in `cantons.js` ergänzen, wenn du für weitere Kantone die direkte Seite kennst (Übersicht: https://www.halterauskunft.ch).
