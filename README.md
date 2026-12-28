# Tolvslaget

Partyspel för mobilen. En person leder och spelar med, gästerna går med via en QR-kod. Inget konto behövs.

Lekar: Vem i rummet?, 0–100, Före eller efter?, Samma tanke, Granne, husvagn, öde ö, Ordet på bordet och Vem är det?

| Fil | Vad den gör |
|---|---|
| `index.html` | Sidan och utseendet |
| `spel.js` | Regler, skärmar och kopplingen mellan mobilerna |
| `fragor.js` | Frågor för provläget |
| `fest.js` | Festens frågor. Öppna inte om du ska tävla |
| `jury.js` | Juryns omdömen: högtidliga, syrliga och snälla för barn |
| `ikon.png`, `delning.png` | Ikon på hemskärmen och bild när länken delas |
| `qr.js` | Ritar QR-koden (qrcode-generator av Kazuhiko Arase, MIT) |
| `supabase.sql` | Databasdelen. Körs en gång i Supabase |

- Ledarlänken är sidans adress följd av `#` och ledarkoden. Lägg aldrig koderna här.
- Provläge med låtsasgäster: `#prova`. Tv-vy: `#tv` följt av gästkoden.
- **Börja om från början** under Ställning raderar namn, bilder och poäng ur databasen.
- När en fil ändras: höj siffran efter `?v=` i `index.html`, så att mobilerna hämtar den nya.
