// Gera as imagens do site a partir dos carros originais (rodar com o vite ligado na porta 5300)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const OUT = process.argv[2];
const GIROS = [ ['cupe','#aab2bb','prata'], ['seda','#a5121b','vermelho'], ['suv','#1d3550','azul'] ];
const FOTOS = [
  ['cupe','#aab2bb'],['cupe','#111317'],['cupe','#d9d4c7'],['cupe','#c2491b'],
  ['seda','#a5121b'],['seda','#e8e8ea'],['seda','#2e3a2f'],
  ['suv','#1d3550'],['suv','#5d636b'],['suv','#f1efe9'],['suv','#6b4a2f'],['seda','#0c1f3d'],
];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:5300/tools/render.html'); await p.waitForFunction(() => window.pronto, { timeout: 60000 });
  for (const [tipo, cor, nome] of GIROS) {
    const dir = path.join(OUT, 'giro', nome); fs.mkdirSync(dir, { recursive: true });
    const frames = await p.evaluate(([t,c]) => window.giro(t, c, 48, 1200, 676, 9.2, 1.45), [tipo, cor]);
    frames.forEach((d, i) => fs.writeFileSync(path.join(dir, String(i).padStart(2,'0') + '.png'), Buffer.from(d.split(',')[1], 'base64')));
    console.log('giro', nome);
  }
  const dir = path.join(OUT, 'fotos'); fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < FOTOS.length; i++) {
    const [tipo, cor] = FOTOS[i];
    const d = await p.evaluate(([t,c]) => window.foto(t, c, -Math.PI/2 + 0.62, 1000, 620, 8.6, 1.35), [tipo, cor]);
    fs.writeFileSync(path.join(dir, `${String(i+1).padStart(2,'0')}-${tipo}.png`), Buffer.from(d.split(',')[1], 'base64'));
  }
  console.log('fotos ok'); await b.close();
})();
