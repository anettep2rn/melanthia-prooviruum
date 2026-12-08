# Melanthia prooviruum

Ühe bändi proovide planeerimise veebirakendus (eestikeelne liides). Lood, proovid ja ülesanded on ühes jagatud
tööruumis ilma kasutajakontodeta; kõik andmed hoitakse Railway PostgreSQL andmebaasis.

**Tehnoloogia:** Next.js 15 (App Router, Server Actions) · TypeScript · Tailwind CSS 4 · Prisma 6 · PostgreSQL · Railway

## Funktsioonid

- **Lood** – pealkiri, valikuline BPM ja häälestus, staatus (idee / töös / esinemisvalmis), valikuline demo-link koos
  lühikirjelduse või ajatempliga. Loo lehel on proovimärkmete ajalugu, lahendamata probleemid ja seotud ülesanded.
- **Proovid** – kuupäev, lugude valik ja järjekord, iga loo harjutamise fookus. Planeerimisel kuvatakse lahendamata
  probleemid ja lõpetamata ülesanded, mida saab prooviga siduda. Proovi ajal kirjutatud märkus salvestatakse **üks kord**
  (`SongNote` on seotud nii loo kui prooviga) ning see ilmub nii proovi kokkuvõttes kui ka loo ajaloos.
- **Salvestised** – helifailide (mp3, m4a, wav, ogg, flac jm, kuni 300 MB) üleslaadimine ja kuulamine otse loo või
  proovi lehel, ilma väliste linkideta. Failid hoitakse Railway Volume'il (vt allpool).
- **Harjutamist vajavad probleemid** – konkreetsed lõigud või mured, mida saab lahendatuks märkida.
- **Ülesanded** – kirjeldus, vastutaja (muudetav liikmete nimekiri), valikuline sihtproov, linnuke; seotud looga või kogu
  bändiga. Filtreerimine vastutaja ja oleku järgi.

## Railway seadistus

1. Loo Railway projektis **PostgreSQL** teenus.
2. Lisa sama projekti **GitHubi repo** teenusena (see repo, haru `main`). Railway ehitab ja paigaldab iga `main`-i pushi
   automaatselt.
3. Rakenduse teenuse **Variables** all lisa viide andmebaasile: `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`.
4. **Settings → Networking → Generate Domain**, et saada avalik aadress.

5. **Salvestiste jaoks:** rakenduse teenusel paremklõps (või **⌘K**) → **Attach Volume**, mount path näiteks `/data`.
   Railway seab siis ise muutuja `RAILWAY_VOLUME_MOUNT_PATH` ja rakendus salvestab helifailid kausta `/data/audio`.
   Ilma Volume'ita on üleslaadimine välja lülitatud (lehel kuvatakse selgitus), sest konteineri ketas tühjendatakse
   iga paigaldusega. Soovi korral saab kausta määrata ka muutujaga `AUDIO_DIR`.

Konfiguratsioon on failis [`railway.json`](railway.json):

- ehitus: `npm run build` (`prisma generate && next build`);
- käivitus: `npm start`, mis teeb järjest `prisma migrate deploy` → `node prisma/seed.mjs` → `next start`;
- tervisekontroll: `/api/health`.

### Andmebaasi migratsioonid

Migratsioonid on kaustas [`prisma/migrations`](prisma/migrations) ja rakendatakse automaatselt iga käivituse alguses
(`prisma migrate deploy`). Skeemi muutmisel loo uus migratsioon ilma andmebaasita, võrreldes eelmist skeemi uuega:

```bash
git show HEAD:prisma/schema.prisma > /tmp/vana.prisma
mkdir -p prisma/migrations/$(date +%Y%m%d%H%M%S)_muudatus
npx prisma migrate diff --from-schema-datamodel /tmp/vana.prisma --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/<loodud kaust>/migration.sql
```

### Näidisandmed

Esimesel käivitusel **tühja** andmebaasiga lisab [`prisma/seed.mjs`](prisma/seed.mjs) **väljamõeldud** näidisandmed:
kolm lugu, kaks proovi, probleemid, ülesanded ja liikmed. Kõik need on selgelt märgistatud („näidislugu“, „(näidis)“,
„Näidisülesanne“, example.com lingid). Pärast esimest korda jäetakse see meelde (`AppMeta` tabel) ja näidisandmeid ei
lisata enam kunagi uuesti – ka siis, kui need kustutad. Näidisandmete vahelejätmiseks määra Railway's
`SEED_SAMPLE_DATA=false` enne esimest paigaldust.

## Arendus

Rakendus töötab ainult Railway's – kohalikku andmebaasi ega serverit ei seadistata. Enne iga pushi:

```bash
npm install
npm run build
```

Andmebaasi ühendus loetakse ainult keskkonnamuutujast `DATABASE_URL`; mandaate ei tohi koodi kirjutada.
