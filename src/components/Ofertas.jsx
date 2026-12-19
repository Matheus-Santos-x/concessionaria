import { useEffect, useRef } from 'react';
import { ArrowRight, BadgePercent, CalendarCheck, ShieldCheck, Wallet } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ESTOQUE, MARCAS, OFERTA, reais } from '../data/loja.js';
import { irPara } from '../lib/rolagem.js';

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  { icone: Wallet, rotulo: 'À vista', valor: OFERTA.avista, formato: reais, nota: 'com laudo e transferência' },
  { icone: BadgePercent, rotulo: 'Sem juros', valor: OFERTA.parcelas, formato: (v) => `${Math.round(v)}x`, nota: 'no cartão, com entrada de 50%' },
  { icone: CalendarCheck, rotulo: 'Parcelas a partir de', valor: OFERTA.parcelaMin, formato: reais, nota: 'em até 60x, sujeito a aprovação' },
  { icone: ShieldCheck, rotulo: 'Garantia', valor: 12, formato: (v) => `${Math.round(v)} meses`, nota: 'motor e câmbio' },
];

/**
 * A "janela" que sobe por cima do destaque. Dentro dela, uma cena presa: os cards das condições
 * chegam um a um, os números contam com a rolagem e o fundo muda de cor. Embaixo, o atalho direto
 * para o estoque (é onde a maioria das pessoas quer chegar).
 */
const irAoEstoque = (marca) => {
  window.dispatchEvent(new CustomEvent('filtrar-marca', { detail: marca }));
  irPara('#estoque');
};
export function Ofertas() {
  const raiz = useRef(null);

  useEffect(() => {
    const celular = window.matchMedia('(max-width: 760px)').matches;
    const ctx = gsap.context(() => {
      const cena = raiz.current.querySelector('.ofertas-cena');
      const atalho = cena.querySelector('.ofertas-atalho');
      const cards = gsap.utils.toArray('.oferta-card', cena);
      const numeros = gsap.utils.toArray('[data-valor]', cena);
      const varredura = cena.querySelector('.ofertas-varredura');
      const letras = gsap.utils.toArray('.ofertas-titulo .l', cena);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: cena,
          start: 'top top',
          end: () => `+=${window.innerHeight * (celular ? 1.6 : 1.8)}`,
          pin: true,
          scrub: celular ? 0.25 : 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // título letra por letra (blur só no PC)
      tl.fromTo(
        letras,
        { opacity: 0, yPercent: 60, filter: celular ? 'none' : 'blur(10px)' },
        { opacity: 1, yPercent: 0, filter: 'blur(0px)', stagger: 0.012, duration: 0.12, ease: 'power2.out' },
        0,
      );
      // cards distribuídos como cartas: saem de um monte no centro, viram e vão para o lugar
      const palco = cena.querySelector('.ofertas-cards');
      const centro = (el) => {
        const r = el.getBoundingClientRect(); const p = palco.getBoundingClientRect();
        return [p.left + p.width / 2 - (r.left + r.width / 2), p.top + p.height / 2 - (r.top + r.height / 2)];
      };
      const giros = [-7, 4, -3, 8];
      cards.forEach((card, i) => {
        tl.fromTo(
          card,
          celular
            ? { opacity: 0, y: 200 + i * 30, rotateX: 50, scale: 0.9 }
            : {
                opacity: 0,
                x: () => centro(card)[0] + i * 4,
                y: () => centro(card)[1] + 260 - i * 6,
                rotate: giros[i],
                rotateY: 180,
                scale: 0.72,
              },
          { opacity: 1, x: 0, y: 0, rotate: 0, rotateY: 0, rotateX: 0, scale: 1, duration: 0.2, ease: 'power3.out' },
          0.12 + i * 0.08,
        );
      });
      tl.fromTo(atalho, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' }, 0.56);
      // números contando junto com a rolagem
      numeros.forEach((el, i) => {
        const alvo = Number(el.dataset.valor);
        const fmt = CARDS[i].formato;
        const obj = { v: alvo * 0.35 };
        el.textContent = fmt(obj.v);
        tl.to(obj, { v: alvo, duration: 0.2, ease: 'power2.out', onUpdate: () => (el.textContent = fmt(obj.v)) }, 0.2 + i * 0.09);
      });
      // faixa gigante vazada no rodapé da cena, andando com a rolagem
      tl.fromTo(cena.querySelector('.ofertas-faixa'), { xPercent: 0, opacity: 0 }, { xPercent: -38, opacity: 1, duration: 1 }, 0);
      // faixa de luz atravessando o fundo e fundo mudando de cor
      tl.fromTo(varredura, { xPercent: -120 }, { xPercent: 220, duration: 0.7 }, 0.05);
      tl.fromTo(cena, { '--fundo-a': '#efece6', '--fundo-b': '#e4ded3' }, { '--fundo-a': '#f6d9c4', '--fundo-b': '#efb08a', duration: 0.45 }, 0.1);
      tl.to(cena, { '--fundo-a': '#1a1c22', '--fundo-b': '#0f1014', '--tinta': '#f3f1ec', duration: 0.25 }, 0.78);
    }, raiz);
    return () => ctx.revert();
  }, []);

  const titulo1 = 'Preço que cabe.';
  const titulo2 = 'Carro que impressiona.';
  // palavras inteiras não quebram no meio; cada letra anima separada
  const letras = (t) =>
    t.split(' ').map((p, k) => (
      <span key={k}>
        <span className="palavra" aria-hidden="true">
          {p.split('').map((c, i) => (
            <span key={i} className="l">
              {c}
            </span>
          ))}
        </span>{' '}
      </span>
    ));

  return (
    <section className="janela" id="ofertas" ref={raiz} aria-labelledby="ofertas-titulo">
      <div className="ofertas-cena">
        <div className="ofertas-varredura" aria-hidden="true" />
        <div className="container ofertas-topo">
          <span className="sobretitulo">Oferta da semana · exemplo</span>
          <h2 className="ofertas-titulo" id="ofertas-titulo">
            <span className="sr-only">
              {titulo1} {titulo2}
            </span>
            <span className="linha">{letras(titulo1)}</span>
            <span className="linha">{letras(titulo2)}</span>
          </h2>
        </div>
        <div className="ofertas-palco">
          <ul className="ofertas-cards">
            {CARDS.map(({ icone: Icone, rotulo, valor, formato, nota }) => (
              <li key={rotulo} className="oferta-card">
                <Icone size={20} strokeWidth={1.6} aria-hidden="true" />
                <span className="oferta-rotulo">{rotulo}</span>
                <strong className="oferta-valor" data-valor={valor}>
                  {formato(valor)}
                </strong>
                <span className="oferta-nota">{nota}</span>
              </li>
            ))}
          </ul>
          <div className="ofertas-atalho">
            <span className="ofertas-atalho-rotulo">Vá direto ao estoque</span>
            <div className="ofertas-atalho-marcas">
              {MARCAS.map((m) => (
                <button key={m} type="button" className="chip" onClick={() => irAoEstoque(m)}>
                  {m}
                </button>
              ))}
            </div>
            <button type="button" className="botao botao-cheio" onClick={() => irAoEstoque('Todas')}>
              Ver os {ESTOQUE.length} carros
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="ofertas-faixa" aria-hidden="true">
          <span>Laudo cautelar · Garantia de 12 meses · Troca na hora · Financiamento em até 60x · </span>
          <span>Laudo cautelar · Garantia de 12 meses · Troca na hora · Financiamento em até 60x · </span>
        </div>
      </div>
    </section>
  );
}
