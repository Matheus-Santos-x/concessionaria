import { useEffect, useRef, useState } from 'react';
import { Hand, Search } from 'lucide-react';
import { Lupa } from './Lupa.jsx';
import { QUADROS_GIRO } from '../data/loja.js';

/**
 * Giro de 360° com fotos: arrastar para os lados troca o quadro; arrastar para cima/baixo rola a página
 * (touch-action: pan-y). Ao soltar, o carro continua girando um pouco e para com atrito.
 */
export function Giro({ pasta, rotulo, lupa = false }) {
  const canvasRef = useRef(null);
  const [mexeu, setMexeu] = useState(false);
  const [lupaAberta, setLupaAberta] = useState(false);
  const estado = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const celular = window.matchMedia('(max-width: 760px)').matches;
    const sufixo = celular ? '-cel' : '';
    const N = QUADROS_GIRO;
    const fotos = new Array(N).fill(null);
    const prontas = new Array(N).fill(false);
    let destruido = false;

    const st = { ang: 0, vel: 0, arrastando: false, ultimoX: 0, ultimoT: 0, raf: 0, desenhado: -1, visivel: true };
    estado.current = st;

    const carregar = (i) => {
      if (fotos[i]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = `${import.meta.env.BASE_URL}img/giro-${pasta}${sufixo}/${String(i).padStart(2, '0')}.webp`;
      fotos[i] = img;
      img.onload = () => {
        img.decode().catch(() => {}).finally(() => {
          if (destruido) return;
          prontas[i] = true;
          st.desenhado = -1;
        });
      };
    };
    // primeiro quadro na hora; o resto pulando de 4 em 4 e depois preenchendo
    carregar(0);
    const fila = [];
    for (let i = 4; i < N; i += 4) fila.push(i);
    for (let i = 1; i < N; i++) if (i % 4) fila.push(i);
    let cursor = 0;
    const bomba = () => {
      if (destruido) return;
      for (let k = 0; k < 4 && cursor < fila.length; k++) carregar(fila[cursor++]);
      if (cursor < fila.length) setTimeout(bomba, 60);
    };
    setTimeout(bomba, 250);

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      st.desenhado = -1;
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(canvas);

    const melhor = (i) => {
      if (prontas[i]) return i;
      for (let o = 1; o < N; o++) {
        if (prontas[(i + o) % N]) return (i + o) % N;
        if (prontas[(i - o + N) % N]) return (i - o + N) % N;
      }
      return -1;
    };

    const desenhar = () => {
      const pos = (((st.ang % 1) + 1) % 1) * N;
      const i = Math.floor(pos) % N;
      const b = melhor(i);
      if (b < 0) return;
      const j = (i + 1) % N;
      // sem mistura entre quadros: no giro ela mostra a roda dobrada (fantasma)
      const mix = 0;
      const chave = b + mix;
      if (chave === st.desenhado) return;
      st.desenhado = chave;
      const img = fotos[b];
      const cw = canvas.width;
      const ch = canvas.height;
      const esc = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * esc;
      const h = img.naturalHeight * esc;
      const x = cw - w; // colado à direita
      const y = (ch - h) * 0.55;
      ctx.clearRect(0, 0, cw, ch);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, x, y, w, h);
      if (mix > 0) {
        ctx.globalAlpha = mix;
        ctx.drawImage(fotos[j], x, y, w, h);
        ctx.globalAlpha = 1;
      }
    };

    let antes = performance.now();
    const passo = (agora) => {
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      if (st.visivel) {
        if (!st.arrastando) {
          if (Math.abs(st.vel) > 0.002) {
            st.ang += st.vel * dt;
            st.vel *= Math.exp(-3.2 * dt);
          } else {
            st.vel = 0;
          }
        }
        desenhar();
      }
      st.raf = requestAnimationFrame(passo);
    };
    st.raf = requestAnimationFrame(passo);

    const io = new IntersectionObserver(([e]) => { st.visivel = e.isIntersecting; });
    io.observe(canvas);

    const porPixel = () => 1 / Math.max(500, canvas.getBoundingClientRect().width * 1.6);
    const down = (e) => {
      st.arrastando = true;
      st.vel = 0;
      st.ultimoX = e.clientX;
      st.ultimoT = performance.now();
      canvas.setPointerCapture?.(e.pointerId);
      setMexeu(true);
    };
    const move = (e) => {
      if (!st.arrastando) return;
      const dx = e.clientX - st.ultimoX;
      const t = performance.now();
      const d = -dx * porPixel();
      st.ang += d;
      const dt = Math.max(0.008, (t - st.ultimoT) / 1000);
      st.vel = st.vel * 0.6 + (d / dt) * 0.4;
      st.ultimoX = e.clientX;
      st.ultimoT = t;
    };
    const up = () => {
      st.arrastando = false;
      st.vel = Math.max(-2.4, Math.min(2.4, st.vel));
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    // teclado: setas giram o carro
    const tecla = (e) => {
      if (e.key === 'ArrowLeft') st.ang -= 1 / N;
      if (e.key === 'ArrowRight') st.ang += 1 / N;
    };
    canvas.addEventListener('keydown', tecla);

    return () => {
      destruido = true;
      cancelAnimationFrame(st.raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('keydown', tecla);
    };
  }, [pasta]);

  return (
    <div className={`giro${mexeu ? ' ja-mexeu' : ''}`}>
      <canvas
        ref={canvasRef}
        className="giro-canvas"
        tabIndex={0}
        role="img"
        aria-label={`${rotulo}. Arraste para os lados ou use as setas para girar o carro.`}
      />
      <div className="giro-dica" aria-hidden="true">
        <Hand size={16} strokeWidth={1.6} />
        <span>Arraste para girar</span>
      </div>
      {lupa && (
        <button type="button" className="giro-lupa" onClick={() => setLupaAberta(true)} aria-label={`Ver o ${rotulo} de perto, em tela cheia`}>
          <Search size={18} strokeWidth={2} />
          <span>Ver de perto</span>
        </button>
      )}
      {lupaAberta && (
        <Lupa
          pasta={pasta}
          rotulo={rotulo}
          angulo={estado.current?.ang ?? 0}
          aoFechar={(a) => {
            if (estado.current) { estado.current.ang = a; estado.current.vel = 0; estado.current.desenhado = -1; }
            setLupaAberta(false);
          }}
        />
      )}
    </div>
  );
}
