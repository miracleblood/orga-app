# Synchronisierung einrichten (einmalig, ca. 10 Minuten)

Damit Computer und iPhone dieselben Daten haben, speichert die App sie zusätzlich in deinem eigenen, kostenlosen **Supabase**-Projekt.

## 1. Supabase-Projekt anlegen

1. Auf https://supabase.com kostenlos registrieren und **New project** anlegen (Region z. B. Frankfurt, Passwort für die Datenbank gut aufbewahren).
2. Warten, bis das Projekt bereit ist (1–2 Minuten).

## 2. Tabelle anlegen

1. Links **SQL Editor** → **New query**.
2. Den kompletten Inhalt von `supabase-setup.sql` einfügen → **Run**.

## 3. Zugangsdaten eintragen

1. **Project Settings → API** (bzw. „API Keys“) öffnen.
2. **Project URL** und den **anon / publishable** Schlüssel kopieren.
   (Niemals den `service_role`/„secret“ Schlüssel verwenden!)
3. Entweder in `config.js` eintragen (dann gilt es für alle Geräte automatisch) – **oder** in der App unter **Daten, Sync & Export** eingeben.

## 4. Konto anlegen und anmelden

1. In der App: **Daten, Sync & Export → Konto erstellen** (E-Mail + Passwort).
2. Supabase schickt eine Bestätigungs-Mail – den Link anklicken (es kann sein, dass danach eine leere Seite erscheint, das ist egal).
3. Zurück in der App **Anmelden**.
4. Auf dem iPhone (in der installierten App) mit derselben E-Mail und demselben Passwort anmelden.

## 5. Fremde Anmeldungen sperren (empfohlen)

Wenn dein Konto funktioniert: In Supabase **Authentication → Sign In / Providers** (bzw. „Settings“) die Option **Allow new users to sign up** ausschalten. Dann kann niemand sonst ein Konto in deinem Projekt anlegen.

## So funktioniert der Sync

- Die App synchronisiert automatisch nach jeder Änderung, beim Öffnen und etwa jede Minute.
- Offline funktioniert alles weiter; sobald wieder Internet da ist, wird abgeglichen.
- Ändern zwei Geräte unterschiedliche Einträge, bleiben beide Änderungen erhalten. Wird **derselbe** Eintrag auf beiden Geräten geändert, gewinnt die neuere Änderung.
- Beim ersten Anmelden werden die Daten auf dem Gerät mit den Online-Daten zusammengeführt – es geht nichts verloren.
