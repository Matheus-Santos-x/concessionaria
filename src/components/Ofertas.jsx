import { useEffect, useRef } from 'react';
import { BadgePercent, CalendarCheck, ShieldCheck, Wallet } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { OFERTA, reais } from '../data/loja.js';

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  { icone: Wallet, rotulo: 'À vista', valor: OFERTA.avista, formato: reais, nota: 'com laudo e transferência' },
  { icone: BadgePercent, rotulo: 'Sem juros', valor: OFERTA.parcelas, formato: (v) => `${Math.round(v)}x`, nota: 'no cartão, com entrada de 50%' },
  { icone: CalendarCheck, rotulo: 'Parcelas a partir de', valor: OFERTA.parcelaMin, formato: reais, nota: 'em até 60x, sujeito a aprovação' },
  { icone: ShieldCheck, rotulo: 'Garantia', valor: 12, formato: (v) => `${Math.round(v)} meses`, nota: 'motor e câmbio' },
];

/**
 * A "janela" que sobe por cima do destaque. Dentro dela, uma cena presa: o carro cresce e depois
 * diminui conforme a rolagem, os cards de preço chegam um a um e o fundo muda de cor.
 */
export function Ofertas() {
  const raiz = useRef(null);

  useEffect(() => {
    const celular = window.matchMedia('(max-width: 760px)').matches;
    const ctx = gsap.context(() => {
      const cena = raiz.current.querySelector('.ofertas-cena');
      const carro = cena.querySelector('.ofertas-carro');
      const cards = gsap.utils.toArray('.oferta-card', cena);
      const numeros = gsap.utils.toArray('[data-valor]', cena);
      const varredura = cena.querySelector('.ofertas-varredura');
      const letras = gsap.utils.toArray('.ofertas-titulo .l', cena);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: cena,
          start: 'top top',
          end: () => `+=${window.innerHeight * (celular ? 2.1 : 2.4)}`,
          pin: true,
          scrub: celular ? 0.25 : 0.5,
          anticipatePin: 1,
        },
      });

      // título letra por letra (blur só no PC)
      tl.fromTo(
        letras,
        { opacity: 0, yPercent: 60, filter: celular ? 'none' : 'blur(10px)' },
        { opacity: 1, yPercent: 0, filter: 'blur(0px)', stagger: 0.012, duration: 0.12, ease: 'power2.out' },
        0,
      );
      // carro: chega pequeno de lado, cresce no centro e depois diminui para dar lugar aos cards
      tl.fromTo(
        carro,
        { xPercent: celular ? 35 : 45, yPercent: 8, scale: 0.55, rotate: -3 },
        { xPercent: 0, yPercent: 0, scale: celular ? 1.12 : 1.18, rotate: 0, duration: 0.32, ease: 'power2.inOut' },
        0.02,
      );
      tl.to(carro, { scale: celular ? 0.86 : 0.82, yPercent: celular ? -6 : -4, duration: 0.3, ease: 'power2.inOut' }, 0.4);
      // cards chegam de lugares diferentes
      const origens = celular
        ? [{ y: 220 }, { y: 260 }, { y: 300 }, { y: 340 }]
        : [{ x: -380, y: 120, rotate: -10 }, { x: 380, y: 140, rotate: 9 }, { x: -320, y: 260, rotate: 7 }, { x: 340, y: 280, rotate: -8 }];
      cards.forEach((card, i) => {
        tl.fromTo(
          card,
          { opacity: 0, scale: 0.86, ...origens[i], filter: celular ? 'none' : 'blur(12px)' },
          { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0, filter: 'blur(0px)', duration: 0.18, ease: 'power3.out' },
          0.4 + i * 0.09,
        );
      });
      // números contando junto com a rolagem
      numeros.forEach((el, i) => {
        const alvo = Number(el.dataset.valor);
        const fmt = CARDS[i].formato;
        const obj = { v: alvo * 0.35 };
        el.textContent = fmt(obj.v);
        tl.to(obj, { v: alvo, duration: 0.2, ease: 'power2.out', onUpdate: () => (el.textContent = fmt(obj.v)) }, 0.44 + i * 0.09);
      });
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
          <img className="ofertas-carro" src={`${import.meta.env.BASE_URL}img/estoque/05-seda.webp`} alt="Honda Sedã Sport 2023 vermelho (foto ilustrativa)" width="820" height="420" />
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
        </div>
      </div>
    </section>
  );
}
