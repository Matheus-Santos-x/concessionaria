import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DESTAQUES, LOJA, linkWhatsapp, reais } from '../data/loja.js';
import { Giro } from './Giro.jsx';
import { Digita, fimDe } from './Digita.jsx';
import { criarLente } from '../lib/portalLente.js';
import { rolarAte } from '../lib/rolagem.js';

// segundos parado no topo antes da câmera entrar sozinha
const ESPERA_ZOOM = 3.5;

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
  const lenteRef = useRef(null);
  const letraRefs = useRef([]);
  const introOk = useRef(false);
  const geo = useRef({ cx: 0, cy: 0, r: 1 });
  const [layout, setLayout] = useState(null);
  const [contando, setContando] = useState(false);
  const respiro = useRef(null);
  const carro = DESTAQUES[0];

  // Roteiro da revelação (segundos depois de entrar no O): cada linha começa quando a anterior acaba
  const T = (() => {
    const v = 0.045;
    const sobre = 'Destaque da semana';
    const l1 = 'Seu próximo';
    const l2 = 'carro está';
    const l3 = 'a um giro.';
    const sub = 'Arraste e confira cada ângulo, sem filtro e sem surpresa. Laudo aprovado, 12 meses de garantia e uma parcela que cabe no seu mês.';
    const t = { sobre: [sobre, 0.35, 0.03] };
    t.l1 = [l1, fimDe(sobre, 0.35, 0.03) + 0.05, v];
    t.l2 = [l2, fimDe(...t.l1) + 0.06, v];
    t.l3 = [l3, fimDe(...t.l2) + 0.06, v];
    t.sub = [sub, fimDe(...t.l3) + 0.1, 0.009];
    const f = t.l3[1] + 0.35;
    t.ficha = f;
    t.marca = [carro.marca, f + 0.15, 0.04];
    t.modelo = [carro.modelo, fimDe(...t.marca) + 0.04, 0.045];
    const dados = `${carro.ano} · ${carro.km.toLocaleString('pt-BR')} km · ${carro.nomeCor}`;
    t.dados = [dados, fimDe(...t.modelo) + 0.04, 0.018];
    t.preco = [reais(carro.preco), fimDe(...t.modelo) + 0.1, 0.06];
    t.selos = ['Laudo aprovado · Garantia de 12 meses · Aceita troca', fimDe(...t.dados) + 0.05, 0.014];
    t.botoes = fimDe(...t.selos) - 0.2;
    // fim da apresentação: só aí a próxima seção pode subir
    t.fim = Math.max(t.botoes + 0.12 + 0.7, fimDe(...t.sub), fimDe(...t.selos)) + 0.2;
    return t;
  })();
  const dg = (k, extra = {}) => <Digita texto={T[k][0]} inicio={T[k][1]} vel={T[k][2]} {...extra} />;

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
      // posição de cada letra (V, R, T, O) para animar uma a uma
      const letras = [{ ch: 'V', x: 0 }, ...[0, 1, 2].map((i) => ({ ch: 'RTO'[i], x: tR.getStartPositionOfChar(i).x }))];
      const vb = { x: total.x - total.h * 0.25, y: total.y - total.h * 0.5, w: total.w + total.h * 0.5, h: total.h * 2 };
      setLayout({ cx, cy, R, espessura, total, xR, letras, vb });
    };
    const fontes = document.fonts?.ready ?? Promise.resolve();
    fontes.then(() => requestAnimationFrame(medir));
    return () => {
      vivo = false;
    };
  }, []);

  // Entrada: cada letra vem de um lado (de leve), gira um pouquinho e encaixa saindo do desfoque
  useEffect(() => {
    if (!layout) return;
    const svg = portalRef.current;
    const letras = letraRefs.current.filter(Boolean);
    const anel = svg.querySelector('.portal-anel');
    const blurs = [...svg.querySelectorAll('.portal-blur')];
    const cap = layout.total.h;
    // [x, y, giro]: V vem da esquerda, R de cima, T de baixo, O da direita
    const de = [
      [-0.42, 0.2, -8],
      [0.05, -0.42, 6],
      [0, 0.45, -5],
      [0.42, -0.18, 8],
    ];
    const tl = gsap.timeline({
      delay: 0.15,
      onComplete: () => {
        // nítido de vez: tira os filtros para o zoom do scroll ficar leve
        [...letras, anel].forEach((el) => el?.removeAttribute('filter'));
        introOk.current = true;
        if (window.scrollY < 4) respiro.current?.play();
        window.dispatchEvent(new Event('portal-pronto'));
      },
    });
    letras.forEach((el, i) => {
      const [dx, dy, r] = de[i];
      const t = 0.1 + i * 0.09;
      tl.fromTo(
        el,
        { x: dx * cap, y: dy * cap, rotation: r, opacity: 0, transformOrigin: '50% 50%' },
        { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.5, ease: 'expo.out' },
        t,
      );
      tl.fromTo(blurs[i], { attr: { stdDeviation: cap * 0.11 } }, { attr: { stdDeviation: 0 }, duration: 1.25, ease: 'power3.out' }, t);
    });
    if (anel) {
      tl.fromTo(anel, { scale: 0.6, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 1.6, ease: 'expo.out' }, 0.05);
      // o anel se desenha; perto do fim tira o tracejado de vez (sem a emenda fininha)
      tl.fromTo(
        anel,
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1.25,
          ease: 'power2.inOut',
          onUpdate() {
            if (Number(gsap.getProperty(anel, 'strokeDashoffset')) < 0.03) anel.style.strokeDasharray = 'none';
          },
        },
        0.2,
      );
      tl.fromTo(blurs[4], { attr: { stdDeviation: cap * 0.09 } }, { attr: { stdDeviation: 0 }, duration: 1.3, ease: 'power3.out' }, 0.05);
    }
    // respiro: depois de encaixar, as letras ficam flutuando de leve (a tela nunca fica parada)
    const resp = gsap.timeline({ paused: true, repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut', duration: 1.8 } });
    letras.forEach((el, i) => {
      const sinal = i % 2 ? 1 : -1;
      resp.to(el, { y: sinal * cap * 0.025, rotation: sinal * 1.2 }, i * 0.22);
    });
    if (anel) resp.to(anel, { scale: 1.025, rotation: 4, duration: 2.2 }, 0.1);
    respiro.current = resp;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) tl.progress(1);
    // aba em segundo plano: espera a pessoa olhar para a página antes de animar
    const aoVer = () => {
      if (!document.hidden) {
        tl.restart(true);
        document.removeEventListener('visibilitychange', aoVer);
      }
    };
    if (document.hidden) {
      tl.pause(0);
      document.addEventListener('visibilitychange', aoVer);
    }
    return () => {
      document.removeEventListener('visibilitychange', aoVer);
      tl.kill();
      resp.kill();
    };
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

      // lente (olho de peixe + rastro) num canvas WebGL; sem WebGL2 fica o SVG puro
      let lente = null;
      try {
        lente = criarLente(lenteRef.current, {
          vb: layout.vb,
          letras: layout.letras,
          fonte: getComputedStyle(document.documentElement).getPropertyValue('--f-display'),
          tamanho: 200,
          cx,
          cy,
          rBuraco: geo.current.r,
          rAnel: layout.R,
          cores: { fundo: '#0b0c0f', anel: '#ff5a1f', letra: '#f6f4ef' },
        });
      } catch (e) {
        lente = null;
      }
      const est = { p: 0, s: 1, pAnt: 0, vel: 0, t: performance.now(), usa: null, chave: '' };
      const suave = (a, b, x) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
      };
      const tick = () => {
        const agora = performance.now();
        const dt = Math.max(8, agora - est.t) / 1000;
        est.t = agora;
        const v = Math.abs(est.p - est.pAnt) / dt;
        est.pAnt = est.p;
        est.vel += (v - est.vel) * 0.2;
        if (est.vel < 0.002) est.vel = 0;
        const p = est.p;
        const usa = !!lente && introOk.current && p > 0.002 && p < 0.985;
        if (usa !== est.usa) {
          est.usa = usa;
          if (respiro.current && introOk.current) {
            if (usa) gsap.to(respiro.current, { progress: 0, duration: 0.25, onComplete: () => respiro.current.pause() });
            else if (p <= 0.002) respiro.current.play();
          }
          lenteRef.current.style.opacity = usa ? '1' : '0';
          svg.style.visibility = usa ? 'hidden' : '';
        }
        if (!usa) return;
        // a lente cresce na entrada e alivia quando o buraco já cobre a tela
        const amt = 0.42 * suave(0, 0.3, p) * (1 - suave(0.72, 1, p));
        const blur = Math.min(0.16, est.vel * 0.075);
        const chave = `${est.s.toFixed(4)}|${amt.toFixed(4)}|${blur.toFixed(4)}`;
        if (chave === est.chave) return;
        est.chave = chave;
        lente.desenhar(est.s, amt, blur);
      };
      gsap.ticker.add(tick);

      const aplicar = (p) => {
        // zoom exponencial: velocidade percebida constante
        const s = Math.pow(sMax, gsap.parseEase('power1.in')(p));
        grupo.setAttribute('transform', `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`);
        est.p = p;
        est.s = s;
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
          lente?.medir();
          est.chave = '';
          aplicar(self.progress);
        },
      });
      // Apresentação no scroll: depois do zoom, 1 tela de rolagem vira o "tempo" da apresentação
      // (os textos se digitam, o carro chega, o cenário acende). Subindo, tudo se desfaz.
      const hero = heroRef.current;
      const iniApresenta = () => palcoRef.current.offsetTop + window.innerHeight * 1.0;
      const fimApresenta = () => iniApresenta() + window.innerHeight * 1.0;
      const cursorFim = fimDe(...T.l3);
      let rodandoSozinho = false;
      const tempo = (q) => {
        const t = q * T.fim;
        hero.style.setProperty('--t', `${t.toFixed(3)}s`);
        hero.classList.toggle('cursor-fim', t >= cursorFim);
      };
      tempo(0);
      ScrollTrigger.create({
        trigger: palcoRef.current,
        start: () => `top+=${window.innerHeight * 1.0} top`,
        end: () => `+=${window.innerHeight * 1.0}`,
        scrub: 0.25,
        onUpdate: (self) => {
          tempo(self.progress);
          // parou no meio da apresentação: ela termina sozinha, no ritmo normal
          clearTimeout(est.parado);
        window.removeEventListener('wheel', aoMexer);
        window.removeEventListener('touchstart', aoMexer);
          if (self.progress > 0.001 && self.progress < 0.999 && !rodandoSozinho) {
            est.parado = setTimeout(() => {
              const y = fimApresenta();
              const falta = Math.max(0, (y - window.scrollY) / window.innerHeight);
              if (falta <= 0.002) return;
              rodandoSozinho = true;
              rolarAte(y, { duracao: falta * T.fim, linear: true, aoFim: () => (rodandoSozinho = false) });
            }, 900);
          }
        },
      });
      const aoMexer = () => {
        rodandoSozinho = false;
      };
      window.addEventListener('wheel', aoMexer, { passive: true });
      window.addEventListener('touchstart', aoMexer, { passive: true });
      est.fimApresenta = fimApresenta;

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
      return () => {
        clearTimeout(est.parado);
        gsap.ticker.remove(tick);
        lente?.destruir();
      };
    }, palcoRef);
    return () => ctx.revert();
  }, [layout]);

  // Duas frentes: quem rola entra pelo O na hora; quem fica parado vê o contador e a câmera entra sozinha
  useEffect(() => {
    let timer = 0;
    let cancelado = false;
    const parar = () => {
      cancelado = true;
      clearTimeout(timer);
      setContando(false);
      tirar();
    };
    const eventos = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const tirar = () => eventos.forEach((ev) => window.removeEventListener(ev, parar));
    const comecar = () => {
      if (cancelado || window.scrollY > 4) return;
      setContando(true);
      timer = setTimeout(() => {
        setContando(false);
        tirar();
        if (cancelado || window.scrollY > 4 || !palcoRef.current) return;
        // entra pelo O e já segue a apresentação inteira, no ritmo dela
        const top = palcoRef.current.offsetTop;
        const vh = window.innerHeight;
        rolarAte(top + vh * 1.0, {
          duracao: 2.4,
          aoFim: () => rolarAte(top + vh * 2.0, { duracao: T.fim, linear: true }),
        });
      }, ESPERA_ZOOM * 1000);
    };
    eventos.forEach((ev) => window.addEventListener(ev, parar, { passive: true }));
    window.addEventListener('portal-pronto', comecar);
    return () => {
      clearTimeout(timer);
      tirar();
      window.removeEventListener('portal-pronto', comecar);
    };
  }, []);

  const vb = layout
    ? `${layout.total.x - layout.total.h * 0.25} ${layout.total.y - layout.total.h * 0.5} ${layout.total.w + layout.total.h * 0.5} ${layout.total.h * 2}`
    : '0 -300 1000 400';

  return (
    <div className="palco" ref={palcoRef}>
      <section className="hero" id="inicio" ref={heroRef} aria-label="Destaque">
        <div className="showroom" aria-hidden="true">
          <div className="showroom-vento">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} style={{ '--i': i }} />
            ))}
          </div>
          <div className="showroom-glow" style={{ '--cor-carro': carro.cor }} />
        </div>

        <div className="hero-grade container">
          <div className="hero-texto">
            <span className="sobretitulo">{dg('sobre')}</span>
            <h1 className="hero-titulo">
              <span className="hero-linha">{dg('l1')}</span>
              <span className="hero-linha">{dg('l2')}</span>
              <em className="hero-linha">{dg('l3', { fica: true })}</em>
            </h1>
            <p className="hero-sub">{dg('sub', { cursor: false })}</p>

            <div className="hero-ficha rv" style={{ '--d': `${T.ficha}s` }} aria-live="polite">
              <span className="hero-marca">{dg('marca', { cursor: false })}</span>
              <strong className="hero-modelo">{dg('modelo', { cursor: false })}</strong>
              <span className="hero-dados">{dg('dados', { cursor: false })}</span>
              <span className="hero-preco">{dg('preco', { cursor: false })}</span>
            </div>
            <p className="hero-selos">{dg('selos')}</p>

            <div className="hero-acoes">
              <a
                className="botao botao-cheio rv"
                style={{ '--d': `${T.botoes}s` }}
                href={linkWhatsapp(`Olá! Tenho interesse no ${carro.marca} ${carro.modelo} ${carro.ano} que vi no site.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Quero esse carro
                <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
              </a>
              <a className="botao botao-vidro rv" style={{ '--d': `${T.botoes + 0.12}s` }} href="#estoque">
                Ver estoque
              </a>
            </div>
          </div>

          <div className="hero-carro">
            {/* cenário do carro: letreiro vazado, luz de cima e a plataforma giratória no chão */}
            <div className="cena" aria-hidden="true">
              <div className="cena-letreiro">GT</div>
              <div className="cena-luz" />
              <div className="cena-piso">
                <div className="cena-anel cena-anel--fora" />
                <div className="cena-anel cena-anel--tracos" />
                <div className="cena-anel cena-anel--arco" />
                <div className="cena-sombra" />
              </div>
            </div>
            <Giro pasta={carro.pasta} rotulo={`${carro.marca} ${carro.modelo} ${carro.ano}`} />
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
          {[0, 1, 2, 3, 4].map((i) => (
            <filter key={i} id={`portal-blur-${i}`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur className="portal-blur" stdDeviation="0" />
            </filter>
          ))}
        </defs>
        <g ref={grupoRef}>
          {layout && (
            <path
              className="portal-fundo"
              fillRule="evenodd"
              d={`M-100000 -100000H100000V100000H-100000Z M${layout.cx - geo.current.r} ${layout.cy} a${geo.current.r} ${geo.current.r} 0 1 0 ${geo.current.r * 2} 0 a${geo.current.r} ${geo.current.r} 0 1 0 ${-geo.current.r * 2} 0Z`}
            />
          )}
          {/* só para medir as letras com a fonte carregada (invisível) */}
          <text data-l="v" className="portal-letra portal-medida" x="0" y="0">
            V
          </text>
          <text data-l="r" className="portal-letra portal-medida" x="0" y="0">
            RTO
          </text>
          {layout && (
            <circle
              className="portal-anel"
              cx={layout.cx}
              cy={layout.cy}
              r={layout.R - layout.espessura / 2}
              strokeWidth={layout.espessura}
              pathLength="1"
              filter="url(#portal-blur-4)"
              onAnimationEnd={(e) => (e.currentTarget.style.strokeDasharray = 'none')}
            />
          )}
          {layout?.letras.map((l, i) => (
            <text
              key={l.ch}
              ref={(el) => (letraRefs.current[i] = el)}
              className="portal-letra"
              x={l.x}
              y="0"
              filter={`url(#portal-blur-${i})`}
            >
              {l.ch}
            </text>
          ))}
        </g>
      </svg>
      <canvas ref={lenteRef} className="portal-lente" aria-hidden="true" />
      <div className={`portal-rodape${contando ? ' is-contando' : ''}`} aria-hidden="true" style={{ '--espera': `${ESPERA_ZOOM}s` }}>
        <span>{LOJA.sobrenome}</span>
        <span className="portal-role">
          <ArrowDown size={14} strokeWidth={1.8} /> Role para entrar
          <i className="portal-contador" />
        </span>
      </div>

      {/* espaço de rolagem: entrada pelo O (105% da tela) + tempo para girar o carro */}
      <div className="palco-espaco" ref={espacoRef} />
      {children}
    </div>
  );
}
