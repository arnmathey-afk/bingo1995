// Télécharge les polices Google une fois pour toutes (lancé après `npm install`),
// pour que l'application fonctionne même sans Internet le soir du bingo.
// En cas d'échec, l'application retombe sur les polices en ligne ou système.
const https = require('https');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'src', 'renderer', 'fonts');
const CSS_URL = 'https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@700&family=Chewy&family=Patrick+Hand&display=swap';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': UA } }, (res) => {
      if (res.statusCode !== 200) { res.resume(); reject(new Error(url + ' → ' + res.statusCode)); return; }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

(async () => {
  try {
    fs.mkdirSync(OUT, { recursive: true });
    let css = (await get(CSS_URL)).toString('utf8');
    // Ne garder que les sous-ensembles latins (suffisants pour le français).
    const blocks = css.split('/*').filter((b) => /^\s*latin \*\//.test(b));
    css = blocks.map((b) => '/*' + b).join('\n');
    const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
    let i = 0;
    for (const url of urls) {
      const name = 'f' + (i++) + '.woff2';
      fs.writeFileSync(path.join(OUT, name), await get(url));
      css = css.replace(url, name);
    }
    fs.writeFileSync(path.join(OUT, 'fonts.css'), css);
    console.log('Polices installées (' + urls.length + ' fichiers).');
  } catch (err) {
    console.warn('Polices non téléchargées (' + err.message + '). Ce n’est pas grave : elles seront chargées en ligne.');
  }
})();
