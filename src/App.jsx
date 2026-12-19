import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Abertura } from './components/Abertura.jsx';
import { Ofertas } from './components/Ofertas.jsx';
import { Marcas } from './components/Marcas.jsx';
import { Estoque } from './components/Estoque.jsx';
import { Simulador } from './components/Simulador.jsx';
import { Troca } from './components/Troca.jsx';
import { Contato, Faixa, Rodape, Topo, ZapFlutuante } from './components/Extras.jsx';
import { guardarLenis } from './lib/rolagem.js';
import { Detalhe } from './components/Detalhe.jsx';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    // Lenis só suaviza mouse e trackpad; no toque o celular usa a rolagem nativa (syncTouch: false)
    const lenis = new Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.95 });
    guardarLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Feixes de luz do fundo: andam de um lado para o outro conforme a rolagem
    const feixes = gsap.utils.toArray('.fundo-feixe');
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const p = self.progress;
        feixes.forEach((f, i) => {
          const dir = i % 2 ? -1 : 1;
          f.style.transform = `translate3d(${(dir * (p * 160 - 40)).toFixed(1)}vw, ${(p * -30).toFixed(1)}vh, 0) rotate(${(-18 + i * 30).toFixed(0)}deg)`;
        });
        document.documentElement.style.setProperty('--progresso', p.toFixed(4));
      },
    });
    const atualizar = () => ScrollTrigger.refresh();
    window.addEventListener('load', atualizar);
    document.fonts?.ready.then(atualizar);
    return () => {
      st.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.removeEventListener('load', atualizar);
    };
  }, []);

  return (
    <>
      <div className="fundo" aria-hidden="true">
        <span className="fundo-feixe" />
        <span className="fundo-feixe" />
        <span className="fundo-feixe" />
      </div>
      <div className="granulado" aria-hidden="true" />
      <Topo />
      <main>
        <Abertura>
          <Ofertas />
        </Abertura>
        <Marcas />
        <Estoque />
        <Faixa />
        <Simulador />
        <Troca />
        <Contato />
      </main>
      <Rodape />
      <ZapFlutuante />
      <Detalhe />
    </>
  );
}
