# car.sahli.com

Mobile Web-App: Kontrollschild fotografieren → Kanton erkennen → offizielle Halterauskunft öffnen → Telefonnummer über tel.search.ch suchen → direkt anrufen.

## Aufbau

| Datei | Zweck |
|---|---|
| `index.html`, `app.js`, `styles.css` | Oberfläche |
| `cantons.js` | Kantone + Links zur offiziellen Halterauskunft (ohne Link → Websuche) |
| `vendor/tesseract/` | Texterkennung (Tesseract.js), läuft komplett im Browser – das Foto verlässt das Handy nicht |
| `api/tel.php` | Kleiner PHP-Proxy zur tel.search.ch API (hält den API-Key geheim) |
| `api/config.sample.php` | Vorlage für `api/config.php` |

## Deployment bei Hostpoint

1. **API-Key holen:** gratis unter https://tel.search.ch/api/getkey
2. **Subdomain anlegen:** Hostpoint Control Panel → *Domains* → `sahli.com` → *Subdomain hinzufügen* → `car`, Zielverzeichnis z.B. `~/www/car.sahli.com`.
3. **SSL aktivieren:** Bei der Subdomain das kostenlose Let's-Encrypt-Zertifikat einschalten (für die Kamera unter Safari nötig: nur über HTTPS).
4. **Dateien hochladen** (SFTP, z.B. mit Cyberduck/FileZilla): den gesamten Inhalt dieses `car/`-Ordners ins Zielverzeichnis.
5. **Key eintragen:** auf dem Server `api/config.sample.php` nach `api/config.php` kopieren und den Key eintragen. `config.php` ist nicht im Git.
6. **PHP-Version:** 8.0 oder neuer (Control Panel → *PHP*).
7. Auf dem iPhone `https://car.sahli.com` in Safari öffnen → Teilen → *Zum Home-Bildschirm*.

## Hinweise

- Die Halterabfrage selbst ist bewusst **nicht automatisiert**: Die Kantone verlangen Registrierung/Gebühr (meist ca. CHF 1), verbieten automatisiertes Abfragen, und Halter können ihre Daten sperren lassen. Die App öffnet die offizielle Seite und kopiert die Nummer in die Zwischenablage.
- Kantonslinks in `cantons.js` ergänzen, wenn du für weitere Kantone die direkte Seite kennst (Übersicht: https://www.halterauskunft.ch).
- tel.search.ch-Nutzungsbedingungen beachten (Gratis-Kontingent pro Tag).
