# Sam Winkler · Organisations-App

**👉 App öffnen: https://miracleblood.github.io/orga-app/**

Web-App (PWA) für Termine, Packliste, Reels, Notizen und Finanzen. Läuft im Browser am Computer (volle Breite) und auf dem iPhone (als App auf dem Home-Bildschirm).

## Lokal starten

```powershell
node serve.js
```

Danach im Browser öffnen: http://localhost:5173

## Aufs iPhone bringen

Für das iPhone muss die App über **HTTPS** erreichbar sein. Am einfachsten:

1. Den Ordner (ohne `Logo/` und `.claude/`) bei einem kostenlosen Static-Hoster hochladen, z. B. **Netlify Drop** (Ordner per Drag & Drop), **GitHub Pages** oder **Cloudflare Pages**.
2. Die Adresse in **Safari** öffnen → **Teilen** → **Zum Home-Bildschirm**.
3. Die App startet dann mit deinem Logo als Icon im Vollbild.

## Wichtig zu den Daten

- Die Daten liegen auf jedem Gerät und – sobald die **Synchronisierung** eingerichtet ist – zusätzlich in deinem Supabase-Projekt. Einrichtung: siehe [SYNC-ANLEITUNG.md](SYNC-ANLEITUNG.md).
- Über **Daten, Sync & Export → Backup speichern / Backup laden** kannst du zusätzlich eine Backup-Datei sichern.
- **In iPhone-Kalender** erzeugt eine Kalenderdatei (.ics) mit Erinnerung. In Safari auf dem iPhone öffnet sich direkt „Zum Kalender hinzufügen“.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Grundgerüst |
| `app.js` | Gesamte Logik (Termine, Packliste, Reels, Notizen, Finanzen, Kalender-Export) |
| `styles.css` | Design (Web + Mobil) |
| `manifest.webmanifest`, `sw.js` | Installierbar als App, offline nutzbar |
| `icons/` | App-Icons aus dem Logo (weißer runder Hintergrund) |
| `serve.js` | Kleiner lokaler Webserver |
