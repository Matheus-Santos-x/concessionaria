import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DESTAQUES, LOJA, linkWhatsapp, reais } from '../data/loja.js';
import { Giro } from './Giro.jsx';

gsap.registerPlugin(ScrollTrigger);

/**
 * Abertura: o nome da loja gigante; rolando, a câmera entra pelo buraco do "O" e o showroom aparece
 * através dele. O destaque (carro girando) fica preso atrás; depois a "janela" (próxima seção) sobe
 * por cima dele e o cobre.
 */
export function Abertura({ children }) {
  const palcoRef = useRef(null);
  const espacoRef = useRef(null);
  const portalRef = useRef(null);
  const grupoRef = useRef(null);
  const heroRef = useRef(null);
  const blurRef = useRef(null);
  const geo = useRef({ cx: 0, cy: 0, r: 1 });
  const [layout, setLayout] = useState(null);
  const [ativo, setAtivo] = useState(0);
  const carro = DESTAQUES[ativo];

  // Monta as letras: V + anel (o "O" desenhado, com o buraco exato) + RTO, medidas depois da fonte carregar
  useLayoutEffect(() => {
    let vivo = true;
    const medir = () => {
      const svg = portalRef.current;
      if (!svg || !vivo) return;
      const tV = svg.querySelector('[data-l="v"]');
      const tR = svg.querySelector('[data-l="r"]');
      const bV = tV.getBBox();
      const cap = bV.height * 0.98;
      const espessura = cap * 0.27;
      const R = cap / 2;
      const gap = cap * 0.06;
      const cx = bV.x + bV.width + gap + R;
      const cy = bV.y + bV.height / 2;
      const xR = cx + R + gap;
      tR.setAttribute('x', xR);
      const bR = tR.getBBox();
      const total = { x: bV.x, y: bV.y, w: bR.x + bR.width - bV.x, h: bV.height };
      geo.current = { cx, cy, r: R - espessura };
      setLayout({ cx, cy, R, espessura, total, xR });
    };
    const fontes = document.fonts?.ready ?? Promise.resolve();
    fontes.then(() => requestAnimationFrame(medir));
    return () => {
      vivo = false;
    };
  }, []);

  // Entrada: o nome sai do desfoque (blur forte → nítido). Filtro SVG, que funciona em qualquer navegador.
  useEffect(() => {
    if (!layout) return;
    const blur = blurRef.current;
    const marca = blur?.closest('svg')?.querySelector('.portal-marca');
    if (!blur || !marca) return;
    const tw = gsap.fromTo(
      blur,
      { attr: { stdDeviation: layout.total.h * 0.16 } },
      {
        attr: { stdDeviation: 0 },
        duration: 1.6,
        delay: 0.1,
        ease: 'power3.out',
        // nítido de vez: tira o filtro para o zoom do scroll ficar leve
        onComplete: () => marca.removeAttribute('filter'),
      },
    );
    return () => tw.kill();
  }, [layout]);

  useEffect(() => {
    if (!layout) return;
    const ctx = gsap.context(() => {
      const svg = portalRef.current;
      const grupo = grupoRef.current;
      const { cx, cy } = layout;
      const escalaMax = () => {
        // quanto aumentar até o buraco do O cobrir a tela inteira (com folga)
        const box = svg.getBoundingClientRect();
        const vb = svg.viewBox.baseVal;
        const k = Math.min(box.width / vb.width, box.height / vb.height);
        const diag = Math.hypot(window.innerWidth, window.innerHeight);
        return (diag / 2 / (geo.current.r * k)) * 1.15;
      };
      let sMax = escalaMax();
      const aplicar = (p) => {
        // zoom exponencial: velocidade percebida constante
        const s = Math.pow(sMax, gsap.parseEase('power1.in')(p));
        grupo.setAttribute('transform', `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`);
        svg.style.opacity = p > 0.985 ? '0' : '1';
        svg.style.pointerEvents = p > 0.6 ? 'none' : 'auto';
        // o showroom vem de longe e assenta (dolly), clareando
        const q = gsap.parseEase('power2.out')(Math.min(1, p * 1.1));
        heroRef.current.style.setProperty('--entrada', q.toFixed(4));
        document.documentElement.style.setProperty('--portal', p.toFixed(4));
      };
      aplicar(0);
      ScrollTrigger.create({
        trigger: palcoRef.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * 1.05}`,
        scrub: 0.35,
        onUpdate: (self) => aplicar(self.progress),
        onRefresh: (self) => {
          sMax = escalaMax();
          aplicar(self.progress);
        },
      });
      // a janela subindo por cima: o destaque recua e escurece
      ScrollTrigger.create({
        trigger: '.janela',
        start: 'top bottom',
        end: 'top top',
        scrub: 0.3,
        onUpdate: (self) => {
          heroRef.current.style.setProperty('--coberto', self.progress.toFixed(4));
          // coberto de vez: para de desenhar o destaque (economiza bateria no celular)
          heroRef.current.style.visibility = self.progress > 0.999 ? 'hidden' : '';
        },
      });
    }, palcoRef);
    return () => ctx.revert();
  }, [layout]);

  const vb = layout
    ? `${layout.total.x - layout.total.h * 0.25} ${layout.total.y - layout.total.h * 0.5} ${layout.total.w + layout.total.h * 0.5} ${layout.total.h * 2}`
    : '0 -300 1000 400';

  return (
    <div className="palco" ref={palcoRef}>
      <section className="hero" id="inicio" ref={heroRef} aria-label="Destaque">
        <div className="showroom" aria-hidden="true">
          <div className="showroom-teto" />
          <div className="showroom-parede" />
          <div className="showroom-chao" />
          <div className="showroom-varredura" />
          <div className="showroom-glow" style={{ '--cor-carro': carro.cor }} />
        </div>

        <div className="hero-grade container">
          <div className="hero-texto">
            <span className="sobretitulo">Seminovos selecionados</span>
            <h1 className="hero-titulo">
              Gire.
              <br />
              Escolha.
              <br />
              <em>Acelere.</em>
            </h1>
            <p className="hero-sub">
              Arraste o carro e veja todos os ângulos. Depois role a página e descubra quanto ele cabe no seu bolso.
            </p>

            <div className="hero-ficha" aria-live="polite">
              <span className="hero-marca">{carro.marca}</span>
              <strong className="hero-modelo">{carro.modelo}</strong>
              <span className="hero-dados">
                {carro.ano} · {carro.km.toLocaleString('pt-BR')} km · {carro.nomeCor}
              </span>
              <span className="hero-preco">{reais(carro.preco)}</span>
            </div>

            <div className="hero-acoes">
              <a
                className="botao botao-cheio"
                href={linkWhatsapp(`Olá! Tenho interesse no ${carro.marca} ${carro.modelo} ${carro.ano} que vi no site.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Quero esse
                <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
              </a>
              <a className="botao botao-vidro" href="#estoque">
                Ver estoque
              </a>
            </div>
          </div>

          <div className="hero-carro">
            <Giro key={carro.pasta} pasta={carro.pasta} rotulo={`${carro.marca} ${carro.modelo} ${carro.ano}`} />
            <div className="hero-cores" role="radiogroup" aria-label="Escolha o carro do destaque">
              {DESTAQUES.map((d, i) => (
                <button
                  key={d.pasta}
                  type="button"
                  role="radio"
                  aria-checked={i === ativo}
                  aria-label={`${d.marca} ${d.modelo}, ${d.nomeCor}`}
                  className={`hero-cor${i === ativo ? ' is-ativo' : ''}`}
                  style={{ '--c': d.cor }}
                  onClick={() => setAtivo(i)}
                >
                  <span className="hero-cor-bola" />
                  <span className="hero-cor-nome">{d.modelo}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <svg
        ref={portalRef}
        className={`portal${layout ? ' is-pronto' : ''}`}
        viewBox={vb}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <filter id="portal-desfoque" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur ref={blurRef} stdDeviation="0" />
          </filter>
        </defs>
        <g ref={grupoRef}>
          {layout && (
            <path
              className="portal-fundo"
              fillRule="evenodd"
              d={`M-100000 -100000H100000V100000H-100000Z M${layout.cx - geo.current.r} ${layout.cy} a${geo.current.r} ${geo.current.r} 0 1 0 ${geo.current.r * 2} 0 a${geo.current.r} ${geo.current.r} 0 1 0 ${-geo.current.r * 2} 0Z`}
            />
          )}
          <g className="portal-marca" filter={layout ? 'url(#portal-desfoque)' : undefined}>
          <text data-l="v" className="portal-letra" x="0" y="0">
            V
          </text>
          {layout && (
            <circle
              className="portal-anel"
              cx={layout.cx}
              cy={layout.cy}
              r={layout.R - layout.espessura / 2}
              strokeWidth={layout.espessura}
              pathLength="1"
              onAnimationEnd={(e) => (e.currentTarget.style.strokeDasharray = 'none')}
            />
          )}
          <text data-l="r" className="portal-letra portal-letra--r" x="0" y="0">
            RTO
          </text>
          </g>
        </g>
      </svg>
      <div className="portal-rodape" aria-hidden="true">
        <span>{LOJA.sobrenome}</span>
        <span className="portal-role">
          <ArrowDown size={14} strokeWidth={1.8} /> Role para entrar
        </span>
      </div>

      {/* espaço de rolagem: entrada pelo O (105% da tela) + tempo para girar o carro */}
      <div className="palco-espaco" ref={espacoRef} />
      {children}
    </div>
  );
}
