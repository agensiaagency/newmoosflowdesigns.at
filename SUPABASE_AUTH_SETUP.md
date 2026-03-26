# Supabase Authentifizierungs-Setup

Diese Anleitung führt Sie durch die Einrichtung der Authentifizierung in Supabase für Moos Flow Designs.

## 1. E-Mail Provider aktivieren
1. Gehen Sie in Ihrem Supabase Dashboard zu **Authentication** (Authentifizierung) > **Providers** (Anbieter).
2. Klicken Sie auf **Email**.
3. Stellen Sie sicher, dass **Enable Email provider** aktiviert ist.
4. (Optional aber empfohlen für die lokale Entwicklung): Deaktivieren Sie "Confirm email" (E-Mail bestätigen), um die Konten sofort zu aktivieren, ohne eine E-Mail senden zu müssen.
5. Klicken Sie auf **Save** (Speichern).

## 2. Administrator-Konto erstellen
1. Gehen Sie im Supabase Dashboard zu **Authentication** > **Users** (Benutzer).
2. Klicken Sie oben rechts auf den Button **Add user** (Benutzer hinzufügen) und wählen Sie **Create new user** (Neuen Benutzer erstellen).
3. Geben Sie die folgenden Zugangsdaten ein:
   - **Email:** `philip@moosflow.de`
   - **Password:** `moosphilip2026!`
4. Stellen Sie sicher, dass die Option **Auto confirm user** (Benutzer automatisch bestätigen) aktiviert ist (falls verfügbar).
5. Klicken Sie auf **Create user** (Benutzer erstellen).

## 3. Fehlerbehebung (Troubleshooting)

### "Invalid login credentials" (Ungültige Anmeldedaten)
- Überprüfen Sie, ob E-Mail und Passwort exakt mit den oben genannten übereinstimmen.
- Achten Sie auf versteckte Leerzeichen am Anfang oder Ende.

### "Email not confirmed" (E-Mail nicht bestätigt)
- Wenn Sie Schritt 1.4 übersprungen haben, müssen Sie die E-Mail-Adresse bestätigen.
- Sie können den Benutzer manuell im Dashboard bestätigen: Gehen Sie zu **Authentication** > **Users**, finden Sie den Benutzer, klicken Sie auf das Drei-Punkte-Menü und wählen Sie **Confirm email**.

### Netzwerkfehler / Fetch Errors
- Stellen Sie sicher, dass Ihre `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY` in den `.env` und `.env.local` Dateien korrekt sind.
- Starten Sie den Entwicklungsserver neu (`npm run dev`).

## 4. Testen
Gehen Sie zur Login-Seite (`/mfd-studio`) und melden Sie sich mit den neu erstellten Zugangsdaten an. Bei Erfolg werden Sie zum Dashboard weitergeleitet.