// Junta JS, CSS e as fontes latinas dentro do index.html da prévia (iframe isolado não busca arquivos com CORS).
// Uso: PREVIA=1 npx vite build --base ./ --outDir <pasta> && node tools/previa.cjs <pasta>
const fs = require('fs');
const path = require('path');
const dir = process.argv[2];
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const assets = path.join(dir, 'assets');
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/assets\/([^"]+\.css)"[^>]*>/, (_, f) => {
  let css = fs.readFileSync(path.join(assets, f), 'utf8');
  // só os subconjuntos latinos viram data: URI; os outros alfabetos saem (o site é em português)
  css = css.replace(/@font-face\{[^}]*\}/g, (bloco) => {
    const m = bloco.match(/url\(([^)]+\.woff2)\)/);
    if (!m) return bloco;
    const nome = path.basename(m[1].replace(/["']/g, ''));
    if (!/-latin-(ext-)?wght/.test(nome)) return '';
    const b64 = fs.readFileSync(path.join(assets, nome)).toString('base64');
    return bloco.replace(m[0], `url(data:font/woff2;base64,${b64})`);
  });
  return `<style>${css}</style>`;
});
html = html.replace(/<script type="module"[^>]*src="\.\/assets\/([^"]+\.js)"[^>]*><\/script>/, (_, f) => {
  const js = fs.readFileSync(path.join(assets, f), 'utf8').replace(/<\/script/gi, '<\\/script');
  return '';
}).replace('</body>', () => {
  const f = fs.readdirSync(assets).find((x) => x.endsWith('.js'));
  const js = fs.readFileSync(path.join(assets, f), 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script type="module">${js}</script>\n</body>`;
});
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
