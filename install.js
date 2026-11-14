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
