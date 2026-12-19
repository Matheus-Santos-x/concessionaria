// Gera o giro de 360° do carro de destaque a partir do GLB (rodar com o vite ligado na porta 5300)
// uso: node tools/gerar-glb.cjs <saida> [quadros]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2]; const N = +(process.argv[3] || 48);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:5300/tools/render-glb.html'); await p.waitForFunction(() => window.pronto, { timeout: 60000 });
  await p.evaluate(() => window.carregar('/tools/modelos/911-turbo.glb', 4.54, 0));
  await p.evaluate(() => window.corrigir()); // tira as manchas claras da textura
  fs.mkdirSync(OUT, { recursive: true });
  for (let i = 0; i < N; i++) {
    const [a, r] = await p.evaluate(([i, N]) => window.giroQuadro(i, N, 2880, 1620, 12.5, 1.7, 0.6), [i, N]);
    const nome = String(i).padStart(2, '0');
    fs.writeFileSync(path.join(OUT, nome + '.png'), Buffer.from(a.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(OUT, nome + '-r.png'), Buffer.from(r.split(',')[1], 'base64'));
    process.stdout.write(nome + ' ');
  }
  await b.close();
})();
