import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Clock, MapPin, Menu, MessageCircle, Search, X } from 'lucide-react';
import { CREDITOS, DIFERENCIAIS, LOJA, linkWhatsapp } from '../data/loja.js';
import { irPara } from '../lib/rolagem.js';
import { TextoBlur } from './TextoBlur.jsx';
import { useHeaderQueSome } from '../lib/headerQueSome.js';

const LINKS = [
  ['#inicio', 'Destaque'],
  ['#ofertas', 'Ofertas'],
  ['#marcas', 'Marcas'],
  ['#estoque', 'Estoque'],
  ['#contato', 'Contato'],
];

export function Topo() {
  const [aberto, setAberto] = useState(false);
  const topoRef = useRef(null);
  useHeaderQueSome(topoRef, aberto);
  const ir = (e, href) => {
    e.preventDefault();
    setAberto(false);
    irPara(href);
  };
  const buscar = () => {
    setAberto(false);
    irPara('#estoque');
    window.dispatchEvent(new Event('abrir-busca'));
  };
  useEffect(() => {
    document.body.classList.toggle('menu-aberto', aberto);
  }, [aberto]);
  return (
    <header className="topo" ref={topoRef}>
      <div className="topo-pilula">
        <a className="topo-logo" href="#inicio" onClick={(e) => ir(e, '#inicio')} aria-label={`${LOJA.nome} ${LOJA.sobrenome}, voltar ao início`}>
          <span className="topo-logo-o" aria-hidden="true" />
          {LOJA.nome}
        </a>
        <nav className={`topo-menu${aberto ? ' is-aberto' : ''}`} aria-label="Seções do site">
          {LINKS.map(([href, nome]) => (
            <a key={href} href={href} onClick={(e) => ir(e, href)}>
              {nome}
            </a>
          ))}
        </nav>
        <div className="topo-acoes">
          <button type="button" className="topo-icone" onClick={buscar} aria-label="Buscar carro">
            <Search size={18} strokeWidth={1.8} />
          </button>
          <a className="topo-zap" href={linkWhatsapp('Olá! Vim pelo site e quero falar com um vendedor.')} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <button type="button" className="topo-icone topo-sanduiche" onClick={() => setAberto((v) => !v)} aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} aria-expanded={aberto}>
            {aberto ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}

/** Faixa infinita com os diferenciais, inclinada, em duas linhas que andam em sentidos opostos. */
export function Faixa() {
  const itens = [...DIFERENCIAIS, ...DIFERENCIAIS];
  return (
    <section className="faixa" aria-label="Diferenciais da loja">
      <ul className="sr-only">
        {DIFERENCIAIS.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {[0, 1].map((linha) => (
        <div key={linha} className={`faixa-linha faixa-linha--${linha}`} aria-hidden="true">
          <div className="faixa-trilho">
            {itens.map((d, i) => (
              <span key={i} className="faixa-item">
                {d}
                <span className="faixa-ponto" />
              </span>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

export function Contato() {
  const secaoRef = useRef(null);
  const fotoRef = useRef(null);
  // parallax: a foto anda mais devagar que a página (profundidade)
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(fotoRef.current, { yPercent: -9 }, {
        yPercent: 9, ease: 'none',
        scrollTrigger: { trigger: secaoRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }, secaoRef);
    return () => ctx.revert();
  }, []);
  return (
    <section className="contato" id="contato" aria-labelledby="contato-titulo" ref={secaoRef}>
      <div className="contato-fundo" aria-hidden="true">
        <picture ref={fotoRef}>
          <source media="(max-width: 760px)" srcSet={`${import.meta.env.BASE_URL}img/fundo/contato-cel.webp`} />
          <img src={`${import.meta.env.BASE_URL}img/fundo/contato.webp`} alt="" loading="lazy" decoding="async" />
        </picture>
      </div>
      <div className="container contato-grade">
        <div>
          <span className="sobretitulo">Visite o showroom</span>
          <TextoBlur id="contato-titulo" className="titulo-secao" texto="O café é por" destaque="nossa conta." />
          <ul className="contato-lista">
            <li>
              <MapPin size={18} strokeWidth={1.6} aria-hidden="true" />
              <span>
                {LOJA.endereco}
                <br />
                {LOJA.cidade}
              </span>
            </li>
            <li>
              <Clock size={18} strokeWidth={1.6} aria-hidden="true" />
              <span>
                {LOJA.horario.map((h) => (
                  <span key={h} className="contato-hora">
                    {h}
                  </span>
                ))}
              </span>
            </li>
          </ul>
          <a className="botao botao-cheio" href={linkWhatsapp('Olá! Quero agendar uma visita ao showroom.')} target="_blank" rel="noopener noreferrer">
            Agendar visita
          </a>
        </div>
        <div className="contato-mapa" aria-hidden="true">
          <div className="mapa-ruas" />
          <span className="mapa-pino">
            <span className="mapa-pulso" />
            <MapPin size={22} strokeWidth={2} />
          </span>
          <span className="mapa-etiqueta">{LOJA.nome} {LOJA.sobrenome}</span>
        </div>
      </div>
    </section>
  );
}

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="container rodape-grade">
        <span className="rodape-logo">
          {LOJA.nome} <em>{LOJA.sobrenome}</em>
        </span>
        <p className="rodape-aviso">{LOJA.aviso}</p>
        <p className="rodape-copy">© {new Date().getFullYear()} {LOJA.nome} {LOJA.sobrenome}</p>
      </div>
      {/* as licenças CC BY / CC BY-SA das fotos pedem o crédito em algum lugar do site: fica aqui, discreto e fechado */}
      <details className="container rodape-creditos">
        <summary>Créditos das fotos</summary>
        <ul>
          {Object.entries(CREDITOS).map(([arq, c]) => (
            <li key={arq}>
              <a href={c.fonte} target="_blank" rel="noopener noreferrer">{c.autor}</a> · {c.licenca}
            </li>
          ))}
        </ul>
      </details>
    </footer>
  );
}

export function ZapFlutuante() {
  return (
    <a className="zap-flutuante" href={linkWhatsapp('Olá! Vim pelo site e quero falar com um vendedor.')} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp">
      <MessageCircle size={24} strokeWidth={1.8} />
    </a>
  );
}
