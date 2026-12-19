import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Plus, X, RotateCcw } from 'lucide-react';
import { QUADROS_GIRO } from '../data/loja.js';
import { pararRolagem, voltarRolagem } from '../lib/rolagem.js';

const ZMIN = 1;
const ZMAX = 3;

/**
 * Lupa: abre o carro em tela cheia com as fotos grandes (pasta -hd).
 * Sem zoom, arrastar gira o carro. Com zoom, arrastar passeia pela foto
 * e a barra de baixo gira. Roda do mouse, pinça (2 dedos), +/− e duplo clique dão zoom.
 */
export function Lupa({ pasta, rotulo, angulo, aoFechar }) {
  const canvasRef = useRef(null);
  const st = useRef({ ang: angulo, z: 1, px: 0, py: 0 }).current;
  const [zoom, setZoom] = useState(1);
  const [giro, setGiro] = useState(angulo);
  const [carregadas, setCarregadas] = useState(0);
  const fecharRef = useRef(null);

  useEffect(() => {
    pararRolagem();
    fecharRef.current?.focus();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const N = QUADROS_GIRO;
    const fotos = new Array(N).fill(null);
    const prontas = new Array(N).fill(false);
    let destruido = false;
    let sujo = true;
    let raf = 0;
    let quantas = 0;

    const carregar = (i) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = `${import.meta.env.BASE_URL}img/giro-${pasta}-hd/${String(i).padStart(2, '0')}.webp`;
      fotos[i] = img;
      img.onload = () => img.decode().catch(() => {}).finally(() => {
        if (destruido) return;
        prontas[i] = true;
        sujo = true;
        setCarregadas(++quantas);
      });
    };
    // começa pelo quadro que já estava na tela e vai abrindo para os lados
    const atual = Math.round((((st.ang % 1) + 1) % 1) * N) % N;
    for (let o = 0; o <= N / 2; o++) {
      carregar((atual + o) % N);
      if (o && o < N / 2) carregar((atual - o + N) % N);
    }

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      sujo = true;
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(canvas);

    const melhor = (i) => {
      for (let o = 0; o < N; o++) {
        if (prontas[(i + o) % N]) return (i + o) % N;
        if (prontas[(i - o + N) % N]) return (i - o + N) % N;
      }
      return -1;
    };
    // tamanho da foto com zoom 1 (inteira na tela)
    const base = (img) => {
      const esc = Math.min(canvas.width / img.naturalWidth, (canvas.height * 0.86) / img.naturalHeight);
      return { w: img.naturalWidth * esc, h: img.naturalHeight * esc };
    };
    // não deixa a foto sair da tela quando tem zoom
    const prender = () => {
      const img = fotos.find((f, k) => prontas[k]);
      if (!img) return;
      const { w, h } = base(img);
      const mx = Math.max(0, (w * st.z - canvas.width) / 2);
      const my = Math.max(0, (h * st.z - canvas.height) / 2);
      st.px = Math.max(-mx, Math.min(mx, st.px));
      st.py = Math.max(-my, Math.min(my, st.py));
    };

    const desenhar = () => {
      if (!sujo) return;
      const i = Math.floor((((st.ang % 1) + 1) % 1) * N) % N;
      const b = melhor(i);
      if (b < 0) return;
      sujo = false;
      const img = fotos[b];
      const { w, h } = base(img);
      const W = w * st.z;
      const H = h * st.z;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (canvas.width - W) / 2 + st.px, (canvas.height - H) / 2 + st.py, W, H);
    };
    const laco = () => {
      desenhar();
      raf = requestAnimationFrame(laco);
    };
    raf = requestAnimationFrame(laco);

    const dpr = () => canvas.width / Math.max(1, canvas.getBoundingClientRect().width);
    // zoom em volta de um ponto da tela (o ponto embaixo do dedo fica parado)
    const zoomEm = (novo, cx, cy) => {
      const r = canvas.getBoundingClientRect();
      const d = dpr();
      const ox = (cx - r.left) * d - canvas.width / 2;
      const oy = (cy - r.top) * d - canvas.height / 2;
      const z = Math.max(ZMIN, Math.min(ZMAX, novo));
      const k = z / st.z;
      st.px = ox - (ox - st.px) * k;
      st.py = oy - (oy - st.py) * k;
      st.z = z;
      if (z === 1) { st.px = 0; st.py = 0; }
      prender();
      sujo = true;
      setZoom(z);
    };
    st.zoomCentro = (fator) => {
      const r = canvas.getBoundingClientRect();
      zoomEm(st.z * fator, r.left + r.width / 2, r.top + r.height / 2);
    };
    st.girarPara = (a) => { st.ang = a; sujo = true; };
    st.zerar = () => { st.z = 1; st.px = 0; st.py = 0; sujo = true; setZoom(1); };

    const roda = (e) => {
      e.preventDefault();
      zoomEm(st.z * Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY);
    };
    canvas.addEventListener('wheel', roda, { passive: false });

    const dedos = new Map();
    let pinca = null;
    let ultimo = null;
    const down = (e) => {
      canvas.setPointerCapture?.(e.pointerId);
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (dedos.size === 2) {
        const [a, b] = [...dedos.values()];
        pinca = { d: Math.hypot(a.x - b.x, a.y - b.y), z: st.z };
      }
      ultimo = { x: e.clientX, y: e.clientY };
    };
    const move = (e) => {
      if (!dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (dedos.size === 2 && pinca) {
        const [a, b] = [...dedos.values()];
        zoomEm(pinca.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinca.d), (a.x + b.x) / 2, (a.y + b.y) / 2);
        return;
      }
      const dx = e.clientX - ultimo.x;
      const dy = e.clientY - ultimo.y;
      ultimo = { x: e.clientX, y: e.clientY };
      if (st.z > 1.02) {
        const d = dpr();
        st.px += dx * d;
        st.py += dy * d;
        prender();
      } else {
        st.ang -= dx / Math.max(500, canvas.getBoundingClientRect().width * 1.4);
        setGiro(st.ang);
      }
      sujo = true;
    };
    const up = (e) => {
      dedos.delete(e.pointerId);
      if (dedos.size < 2) pinca = null;
      const resto = [...dedos.values()][0];
      if (resto) ultimo = { ...resto };
    };
    const duplo = (e) => zoomEm(st.z > 1.5 ? 1 : 2.4, e.clientX, e.clientY);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('dblclick', duplo);

    const tecla = (e) => {
      if (e.key === 'Escape') aoFechar(st.ang);
      if (e.key === 'ArrowLeft') { st.ang -= 1 / N; sujo = true; setGiro(st.ang); }
      if (e.key === 'ArrowRight') { st.ang += 1 / N; sujo = true; setGiro(st.ang); }
      if (e.key === '+' || e.key === '=') st.zoomCentro(1.4);
      if (e.key === '-') st.zoomCentro(1 / 1.4);
    };
    window.addEventListener('keydown', tecla);

    return () => {
      destruido = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('wheel', roda);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('dblclick', duplo);
      window.removeEventListener('keydown', tecla);
      voltarRolagem();
    };
  }, [pasta]);

  const N = QUADROS_GIRO;
  const passoGiro = Math.round((((giro % 1) + 1) % 1) * N) % N;

  return createPortal(
    <div className="lupa" role="dialog" aria-modal="true" aria-label={`${rotulo} em tela cheia`} data-lenis-prevent>
      <div className="lupa-topo">
        <span className="lupa-nome">{rotulo}</span>
        <button ref={fecharRef} className="lupa-botao" onClick={() => aoFechar(st.ang)} aria-label="Fechar a lupa">
          <X size={20} />
        </button>
      </div>
      <canvas ref={canvasRef} className={`lupa-canvas${zoom > 1.02 ? ' com-zoom' : ''}`} />
      {carregadas < 8 && <div className="lupa-carregando">Carregando fotos em alta…</div>}
      <div className="lupa-base">
        <div className="lupa-zoom">
          <button className="lupa-botao" onClick={() => st.zoomCentro(1 / 1.4)} disabled={zoom <= 1} aria-label="Diminuir zoom">
            <Minus size={18} />
          </button>
          <span className="lupa-valor">{zoom.toFixed(1).replace('.', ',')}×</span>
          <button className="lupa-botao" onClick={() => st.zoomCentro(1.4)} disabled={zoom >= ZMAX} aria-label="Aumentar zoom">
            <Plus size={18} />
          </button>
          <button className="lupa-botao" onClick={() => st.zerar()} disabled={zoom <= 1} aria-label="Ver o carro inteiro">
            <RotateCcw size={16} />
          </button>
        </div>
        <label className="lupa-giro">
          <span>Girar</span>
          <input
            type="range"
            min="0"
            max={N - 1}
            value={passoGiro}
            onChange={(e) => {
              const a = Number(e.target.value) / N + 0.001;
              setGiro(a);
              st.girarPara(a);
            }}
          />
        </label>
        <p className="lupa-dica">{zoom > 1.02 ? 'Arraste para passear pela foto' : 'Arraste para girar · role ou pince para dar zoom'}</p>
      </div>
    </div>,
    document.body,
  );
}
