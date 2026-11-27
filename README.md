# vartit – Hintakello iPhonelle

Kotivalikon widget, joka näyttää pörssisähkön hinnat seuraaville 12 tunnille
kellotauluna – sama hintakello kuin [vartit.fi](https://vartit.fi):ssä ja
[Android-widgetissä](https://github.com/19115953/vartit-android). Hinnat ovat
Suomen (FI) vartin hintoja sentteinä per kWh, alv 25,5 % mukaan lukien.

Widget toimii ilmaisessa [Scriptable](https://apps.apple.com/app/scriptable/id1405459188)-sovelluksessa,
joten App Storea, Macia tai Applen kehittäjätiliä ei tarvita.

> **Testiversio.** Kuvat alla ovat testiympäristön piirtämiä, eivät
> iPhonen kuvakaappauksia. Palaute on tervetullutta.

| Suuri | Keskikokoinen | Pieni |
|---|---|---|
| <img src="screenshots/large.png" width="300" alt="Suuri widget tavallisena päivänä: nykyinen ja kolme seuraavaa varttia kellon yläpuolella"> | <img src="screenshots/medium.png" width="300" alt="Keskikokoinen widget: kello ja vartit ruudukkona"> | <img src="screenshots/small.png" width="150" alt="Pieni widget: nykyinen hinta kellon keskellä"> |

*Tavallinen päivä: lauantai 28.11.2026 klo 9.20 (hinnat 7–19 snt).*

### Erilaisia päiviä

| Hyvin kallis päivä | Huomisen hinnat puuttuvat | Negatiivinen yö |
|---|---|---|
| <img src="screenshots/kallis-paiva.png" width="260" alt="Suuri widget kalliina päivänä: pitkät punaiset palkit hintoineen, tuntinumeroiden tilalla valkoiset tuntimerkit"> | <img src="screenshots/huominen-puuttuu.png" width="260" alt="Suuri widget halpana päivänä: huomisen kohdalla viivoitettu kiila"> | <img src="screenshots/negatiivinen-yo.png" width="260" alt="Suuri widget yöllä: siniset alle nollan hinnat"> |
| To 26.11.2026 klo 7.30. Palkit peittävät tuntinumerot, joten niiden paikalla on valkoiset **tuntimerkit**. **10 ja 20 sentin päärenkaat** näkyvät tummana varjona palkkien yli. Yli 30 sentin palkeissa on hinta. | La 3.10.2026 klo 13.20. Huomisen hintoja ei ole vielä julkaistu (Nord Pool julkaisee ne iltapäivällä), joten niiden kohdalla on **viivoitettu kiila**. | Ti 6.10.2026 klo 1.20. **Sininen** = hinta alle nollan; `<0,00` on niin pieni negatiivinen hinta, että se pyöristyisi nollaksi. Tumma tausta on yö. |

## Asennus

1. Asenna **Scriptable** App Storesta (ilmainen).
2. Avaa Scriptable, paina oikeasta yläkulmasta **+** ja liitä uuteen
   skriptiin tämä koodi (sama kuin tiedosto [install.js](install.js)):

   ```js
   // vartit – asennus ja päivitys Scriptableen.
   // Lataa uusimman Vartit-skriptin GitHubista ja tallentaa sen Scriptableen
   // nimellä "Vartit". Aja uudelleen, kun haluat päivittää.
   const URL = 'https://raw.githubusercontent.com/19115953/vartit-iphone/main/dist/vartit.js';
   const req = new Request(URL);
   const code = await req.loadString();
   if (req.response.statusCode !== 200 || !code.includes('vartit.main()')) {
     throw new Error(`Lataus epäonnistui (HTTP ${req.response.statusCode})`);
   }
   let fm = FileManager.local();
   try {
     if (FileManager.iCloud().isFileStoredIniCloud(module.filename)) fm = FileManager.iCloud();
   } catch (e) {}
   fm.writeString(fm.joinPath(fm.documentsDirectory(), 'Vartit.js'), code);
   const version = (code.match(/vartit (\d+\.\d+\.\d+)/) || [])[1] || '?';
   const a = new Alert();
   a.title = `Vartit ${version} asennettu`;
   a.message = 'Lisää nyt widget: paina kotivalikkoa pitkään → Muokkaa → Lisää widget → Scriptable. Paina sitten widgetiä pitkään → Muokkaa widgetiä → Script: Vartit.';
   a.addAction('OK');
   await a.present();
   ```

3. Paina alhaalta **▶** (Suorita). Scriptableen ilmestyy skripti **Vartit**.
   Sen voi avata Scriptablessa, niin näkee esikatselun.
4. Lisää widget: paina kotivalikkoa pitkään → **Muokkaa** → **Lisää widget**
   → **Scriptable** → valitse koko (pieni, keskikokoinen tai suuri) → **Lisää
   widget**.
5. Paina lisättyä widgetiä pitkään → **Muokkaa widgetiä** → **Script**:
   valitse **Vartit**.

Widgetin napauttaminen avaa vartit.fi:n.

**Kieli** seuraa puhelimen kieltä (suomi, ruotsi, englanti tai viro; muuten
suomi). Kielen voi valita myös itse kirjoittamalla widgetin asetusten
**Parameter**-kenttään `fi`, `sv`, `en` tai `et`.

**Päivitys:** aja asennusskripti (vaihe 2) uudelleen. Se korvaa
Vartit-skriptin uusimmalla versiolla; widgetit jatkavat sellaisenaan.

## Hyvä tietää

- **iOS päättää, milloin widget päivittyy.** Widget pyytää päivitystä joka
  vartti, mutta iPhone päivittää kotivalikon widgetejä tyypillisesti noin
  15–30 minuutin välein. Kellonajan nuoli piirretään päivityshetken mukaan,
  joten se voi olla hetken jäljessä (Androidilla kello itse liikuttaa
  nuolta). Widget päivittyy heti, kun Scriptablen avaa.
- Hinnat ladataan kerran päivässä, ja iltapäivällä klo 14 jälkeen noin
  25 minuutin välein, kunnes huomisen hinnat on julkaistu. Ilman verkkoa
  widget näyttää viimeksi ladatut hinnat.
- Lukitusnäytön widgeteissä (pyöreä, suorakaide, tekstirivi) näkyy hinta
  tekstinä, koska iOS näyttää ne yksivärisinä.

## Kehittäjälle

`dist/vartit.js` on yksi Scriptable-skripti, joka rakennetaan vartit.fi:n
omasta kellokoodista (sivuston repo `../vartit`, tai `VARTIT_SITE=...`):

```sh
npm install
npm run build   # -> dist/vartit.js
npm test        # Scriptable-mock + vertailu librsvg:hen, kuvat test/out/
```

- `src/entry.js` – sivuston `renderClock` → widgetin SVG (samat muutokset
  kuin Android-widgetissä + kellonajan nuoli ja 2×2-ruudukko).
- `src/svg-render.js` – pieni SVG-piirtäjä Scriptablen DrawContextille
  (polut, kaaret, muunnokset, leikkaus, katkoviivat, kuviotäyttö, teksti
  kirjainten ääriviivoina).
- `src/widget.js` – hintojen lataus ja välimuisti, koot ja asettelu.
- `src/glyphs.js` – `tools/make-font.mjs`:n tuottamat kirjainmuodot
  Liberation Sans -fontista ([SIL OFL 1.1](fonts/OFL.txt)).
