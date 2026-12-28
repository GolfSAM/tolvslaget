# Tolvslaget

Partyspel för mobilen. En person leder och spelar med, gästerna går med via en QR-kod. Inget konto behövs.

| Fil | Vad den gör |
|---|---|
| `index.html` | Sidan och utseendet |
| `spel.js` | Regler, skärmar och kopplingen mellan mobilerna |
| `fragor.js` | Frågor för provläget |
| `fest.js` | Festens frågor. Öppna inte om du ska tävla |
| `qr.js` | Ritar QR-koden (qrcode-generator av Kazuhiko Arase, MIT) |
| `supabase.sql` | Databasdelen. Körs en gång i Supabase |

- Ledarlänken är sidans adress följd av `#` och ledarkoden. Lägg aldrig koderna här.
- Prova själv med låtsasgäster: sidans adress följd av `#prova`.
- **Börja om från början** under Ställning raderar namn, bilder och poäng ur databasen.
