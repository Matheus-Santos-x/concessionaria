import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ESTOQUE, FUNDO_MARCA, MARCAS } from '../data/loja.js';
import { irPara } from '../lib/rolagem.js';

gsap.registerPlugin(ScrollTrigger);

const mistura = (a, b, t) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

export function filtrarMarca(marca) {
  window.dispatchEvent(new CustomEvent('filtrar-marca', { detail: marca }));
  irPara('#estoque');
}

/**
 * Marcas: seção presa. Os nomes passam pela tela; o que está no centro cresce, fica nítido e ganha cor,
 * os outros encolhem e desfocam. O fundo muda de tom a cada marca.
 */
export function Marcas() {
  const raiz = useRef(null);
  const [ativa, setAtiva] = useState(0);
  const total = ESTOQUE.filter((c) => c.marca === MARCAS[ativa]).length;

  useEffect(() => {
    const celular = window.matchMedia('(max-width: 760px)').matches;
    const ctx = gsap.context(() => {
      const cena = raiz.current.querySelector('.marcas-cena');
      const trilho = cena.querySelector('.marcas-trilho');
      const itens = gsap.utils.toArray('.marca-item', trilho);
      const n = itens.length;
      let centros = [];
      let ultimo = -1;
      const medir = () => {
        centros = itens.map((el) => el.offsetLeft + el.offsetWidth / 2);
      };
      const aplicar = (p) => {
        const pos = p * (n - 1);
        const i0 = Math.floor(pos);
        const f = pos - i0;
        const c0 = centros[i0] ?? 0;
        const c1 = centros[Math.min(n - 1, i0 + 1)] ?? c0;
        const centro = c0 + (c1 - c0) * f;
        trilho.style.transform = `translate3d(${(window.innerWidth / 2 - centro).toFixed(1)}px,0,0)`;
        itens.forEach((el, i) => {
          const d = Math.min(1, Math.abs(i - pos));
          // no centro, a palavra cabe na tela (VOLKSWAGEN é bem mais larga que JEEP)
          const caber = Math.min(1, (window.innerWidth * 0.9) / Math.max(1, el.offsetWidth));
          const s = caber * (1 - d * (celular ? 0.5 : 0.58));
          el.style.transform = `scale(${s.toFixed(3)})`;
          el.style.opacity = (1 - d * 0.72).toFixed(3);
          if (!celular) el.style.filter = d > 0.02 ? `blur(${(d * 7).toFixed(1)}px)` : 'none';
          el.classList.toggle('is-centro', d < 0.5);
        });
        const a = FUNDO_MARCA[i0];
        const b = FUNDO_MARCA[Math.min(n - 1, i0 + 1)];
        cena.style.backgroundColor = mistura(a, b, f);
        const idx = Math.round(pos);
        if (idx !== ultimo) {
          ultimo = idx;
          setAtiva(idx);
        }
      };
      medir();
      ScrollTrigger.create({
        trigger: cena,
        start: 'top top',
        end: () => `+=${window.innerHeight * (n - 1) * (celular ? 0.55 : 0.62)}`,
        pin: true,
        scrub: celular ? 0.25 : 0.45,
        onUpdate: (self) => aplicar(self.progress),
        onRefresh: (self) => {
          medir();
          aplicar(self.progress);
        },
      });
      aplicar(0);
    }, raiz);
    return () => ctx.revert();
  }, []);

  return (
    <section className="marcas" id="marcas" ref={raiz} aria-labelledby="marcas-titulo">
      <div className="marcas-cena">
        <div className="container marcas-topo">
          <span className="sobretitulo sobretitulo--claro">As marcas do nosso pátio</span>
          <h2 className="marcas-titulo" id="marcas-titulo">
            Escolha pela marca.
          </h2>
        </div>
        <ul className="marcas-trilho">
          {MARCAS.map((m) => (
            <li key={m} className="marca-item">
              <button type="button" className="marca-botao" onClick={() => filtrarMarca(m)}>
                {m}
              </button>
            </li>
          ))}
        </ul>
        <div className="container marcas-rodape">
          <p className="marcas-contagem" aria-live="polite">
            <strong>{total}</strong> {total === 1 ? 'carro' : 'carros'} {MARCAS[ativa]} no estoque
          </p>
          <button type="button" className="botao botao-claro" onClick={() => filtrarMarca(MARCAS[ativa])}>
            Ver {MARCAS[ativa]}
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
