import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Calendar, ChevronLeft, ChevronRight, Cog, Fuel, Gauge, Palette, ShieldCheck, Car } from 'lucide-react';
import { CREDITOS, DIFERENCIAIS, ESTOQUE, fotosDe, linkWhatsapp, reais } from '../data/loja.js';
import { pararRolagem, voltarRolagem, irPara } from '../lib/rolagem.js';

export const parcela = (preco, meses = 48, entrada = 0.5, taxa = 0.0139) =>
  Math.round((preco * (1 - entrada) * taxa) / (1 - Math.pow(1 + taxa, -meses)));

/** Abre a página do carro: muda o endereço para #carro-<slug> (o botão voltar do celular fecha). */
export const abrirCarro = (slug) => {
  if (location.hash !== `#carro-${slug}`) location.hash = `carro-${slug}`;
};
const slugDoHash = () => (location.hash.startsWith('#carro-') ? location.hash.slice(7) : null);

function Galeria({ carro }) {
  const fotos = fotosDe(carro);
  const trilho = useRef(null);
  const [i, setI] = useState(0);
  const ir = (n) => {
    const el = trilho.current;
    const k = Math.max(0, Math.min(fotos.length - 1, n));
    el.children[k]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
  };
  const aoRolar = () => {
    const el = trilho.current;
    setI(Math.round(el.scrollLeft / el.clientWidth));
  };
  const credito = (f) => CREDITOS[f.split('/').pop()];
  return (
    <div className="det-galeria">
      <motion.div layoutId={`foto-${carro.id}`} className="det-foto-caixa">
        <div className="det-trilho" ref={trilho} onScroll={aoRolar} tabIndex={0} aria-label="Fotos do carro"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') ir(i + 1);
            if (e.key === 'ArrowLeft') ir(i - 1);
          }}
        >
          {fotos.map((f, k) => (
            <figure key={f} className="det-foto">
              <img src={f} alt={`${carro.marca} ${carro.modelo}, foto ${k + 1}`} loading={k ? 'lazy' : 'eager'} />
              {credito(f) && (
                <figcaption>
                  Foto: {credito(f).autor} · {credito(f).licenca}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </motion.div>
      {fotos.length > 1 && (
        <div className="det-galeria-nav">
          <button type="button" onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Foto anterior">
            <ChevronLeft size={20} />
          </button>
          <span>
            {i + 1} / {fotos.length}
          </span>
          <button type="button" onClick={() => ir(i + 1)} disabled={i === fotos.length - 1} aria-label="Próxima foto">
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}

function Pagina({ carro, fechar }) {
  const caixa = useRef(null);
  const parecidos = useMemo(
    () => ESTOQUE.filter((c) => c.id !== carro.id && (c.tipo === carro.tipo || c.marca === carro.marca)).slice(0, 3),
    [carro],
  );
  useEffect(() => {
    caixa.current?.scrollTo({ top: 0 });
    caixa.current?.focus({ preventScroll: true });
  }, [carro]);
  const msg = `Olá! Tenho interesse no ${carro.marca} ${carro.modelo} ${carro.versao} ${carro.ano} (${reais(carro.preco)}) que vi no site.`;
  const ficha = [
    [Calendar, 'Ano', carro.ano],
    [Gauge, 'Quilometragem', `${carro.km.toLocaleString('pt-BR')} km`],
    [Cog, 'Câmbio', carro.cambio],
    [Fuel, 'Combustível', carro.combustivel],
    [Car, 'Motor', carro.motor],
    [Palette, 'Cor', carro.cor],
  ];
  const levarPara = (alvo) => {
    fechar();
    setTimeout(() => irPara(alvo), 450);
  };

  return (
    <motion.div
      className="det"
      role="dialog"
      aria-modal="true"
      aria-label={`${carro.marca} ${carro.modelo}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
    >
      <div className="det-rolagem" ref={caixa} tabIndex={-1} data-lenis-prevent>
        <header className="det-topo">
          <button type="button" className="det-voltar" onClick={fechar}>
            <ArrowLeft size={18} aria-hidden="true" /> Voltar
          </button>
          <span className="det-topo-nome">
            {carro.marca} {carro.modelo}
          </span>
          <a className="botao botao-cheio det-topo-zap" href={linkWhatsapp(msg)} target="_blank" rel="noopener noreferrer">
            Quero esse
          </a>
        </header>

        <div className="det-grade container">
          <Galeria carro={carro} />

          <motion.div
            className="det-resumo"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.15, type: 'spring', stiffness: 200, damping: 26 } }}
          >
            <span className="sobretitulo">
              {carro.marca} · {carro.tipo}
            </span>
            <h2 className="det-titulo">
              {carro.modelo} <em>{carro.versao}</em>
            </h2>
            <p className="det-linha">
              {carro.ano} · {carro.km.toLocaleString('pt-BR')} km · {carro.cambio}
            </p>
            <div className="det-preco">
              <strong>{reais(carro.preco)}</strong>
              <span>
                ou 48x de <b>{reais(parcela(carro.preco))}</b> com 50% de entrada*
              </span>
            </div>
            <div className="det-acoes">
              <a className="botao botao-cheio" href={linkWhatsapp(msg)} target="_blank" rel="noopener noreferrer">
                Quero esse carro <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
              </a>
              <button type="button" className="botao botao-vidro" onClick={() => levarPara('#simular')}>
                Simular parcela
              </button>
              <button type="button" className="botao botao-vidro" onClick={() => levarPara('#troca')}>
                Avaliar minha troca
              </button>
            </div>
            <ul className="det-garantias">
              {DIFERENCIAIS.slice(0, 4).map((d) => (
                <li key={d}>
                  <ShieldCheck size={16} strokeWidth={1.8} aria-hidden="true" /> {d}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <section className="det-secao container" aria-labelledby="det-ficha">
          <h3 id="det-ficha" className="det-subtitulo">
            Ficha do carro
          </h3>
          <dl className="det-ficha">
            {ficha.map(([Icone, rotulo, valor]) => (
              <div key={rotulo}>
                <dt>
                  <Icone size={16} strokeWidth={1.7} aria-hidden="true" /> {rotulo}
                </dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </section>

        {parecidos.length > 0 && (
          <section className="det-secao container" aria-labelledby="det-parecidos">
            <h3 id="det-parecidos" className="det-subtitulo">
              Você também pode gostar
            </h3>
            <ul className="det-parecidos">
              {parecidos.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => abrirCarro(p.slug)}>
                    <img src={fotosDe(p)[0]} alt="" loading="lazy" />
                    <span className="det-p-nome">
                      {p.marca} {p.modelo}
                    </span>
                    <span className="det-p-preco">{reais(p.preco)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="nota-pe container det-nota">
          * Loja de exemplo: preço, km, ano e condições são fictícios. Simulação com taxa de exemplo de 1,39% a.m.
          Fotos reais de modelos iguais, usadas com licença livre (créditos na foto).
        </p>
      </div>
    </motion.div>
  );
}

/** Página inteira de cada carro, aberta por cima do site (endereço #carro-<slug>). */
export function Detalhe() {
  const [slug, setSlug] = useState(slugDoHash);
  const carro = ESTOQUE.find((c) => c.slug === slug) ?? null;

  useEffect(() => {
    const aoMudar = () => setSlug(slugDoHash());
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);

  useEffect(() => {
    if (!carro) return;
    pararRolagem();
    const esc = (e) => e.key === 'Escape' && fechar();
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('keydown', esc);
      voltarRolagem();
    };
  }, [carro]);

  const fechar = () => {
    // tira o #carro do endereço sem pular a página
    try {
      history.pushState('', document.title, location.pathname + location.search);
    } catch {
      location.hash = '';
    }
    setSlug(null);
  };

  return <AnimatePresence>{carro && <Pagina key="det" carro={carro} fechar={fechar} />}</AnimatePresence>;
}
