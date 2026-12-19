import { useEffect, useRef } from 'react';
import { ClipboardCheck, Repeat2, ShieldCheck, Wallet } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { OFERTA, reais } from '../data/loja.js';

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  { icone: Wallet, rotulo: 'À vista', valor: OFERTA.avista, formato: reais, nota: 'com laudo e transferência' },
  { icone: Repeat2, rotulo: 'Avaliação da troca', valor: OFERTA.avaliacaoMin, formato: (v) => `${Math.round(v)} min`, nota: 'com o seu carro aqui na loja' },
  { icone: ClipboardCheck, rotulo: 'Itens vistoriados', valor: OFERTA.itensLaudo, formato: (v) => `${Math.round(v)}+`, nota: 'no laudo de cada carro' },
  { icone: ShieldCheck, rotulo: 'Garantia', valor: 12, formato: (v) => `${Math.round(v)} meses`, nota: 'motor e câmbio' },
];

/**
 * A "janela" que sobe por cima do destaque. Dentro dela, uma cena presa: os cards das condições
 * chegam um a um, os números contam com a rolagem e o fundo muda de cor.
 */
export function Ofertas() {
  const raiz = useRef(null);

  useEffect(() => {
    const celular = window.matchMedia('(max-width: 760px)').matches;
    const ctx = gsap.context(() => {
      const cena = raiz.current.querySelector('.ofertas-cena');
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
      // o título já se forma enquanto a janela sobe (antes ficava uma tela vazia)
      gsap.fromTo(
        letras,
        { opacity: 0, yPercent: 60, filter: celular ? 'none' : 'blur(10px)' },
        { opacity: 1, yPercent: 0, filter: 'blur(0px)', stagger: 0.02, ease: 'power2.out', scrollTrigger: { trigger: cena, start: 'top 90%', end: 'top 45%', scrub: 0.4 } },
      );
      // cards entrando da direita para a esquerda, um atrás do outro, presos à rolagem
      cards.forEach((card, i) => {
        tl.fromTo(
          card,
          { x: () => window.innerWidth * 1.05, rotate: 5, opacity: 1 },
          { x: 0, rotate: 0, opacity: 1, duration: 0.34, ease: 'power1.out' },
          0.02 + i * 0.15,
        );
      });
      // números contando junto com a rolagem
      numeros.forEach((el, i) => {
        const alvo = Number(el.dataset.valor);
        const fmt = CARDS[i].formato;
        const obj = { v: alvo * 0.35 };
        el.textContent = fmt(obj.v);
        tl.to(obj, { v: alvo, duration: 0.2, ease: 'power2.out', onUpdate: () => (el.textContent = fmt(obj.v)) }, 0.32 + i * 0.13);
      });
      // faixa de luz atravessando o fundo e fundo mudando de cor
      tl.fromTo(varredura, { xPercent: -120 }, { xPercent: 220, duration: 0.7 }, 0.05);
      tl.fromTo(cena, { '--fundo-a': '#efece6', '--fundo-b': '#e4ded3' }, { '--fundo-a': '#f6d9c4', '--fundo-b': '#efb08a', duration: 0.45 }, 0.1);
      tl.to(cena, { '--fundo-a': '#1a1c22', '--fundo-b': '#0f1014', '--tinta': '#f3f1ec', duration: 0.2 }, 0.9);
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
        </div>
      </div>
    </section>
  );
}
