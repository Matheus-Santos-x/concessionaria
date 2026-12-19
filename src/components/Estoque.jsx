import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Expand, Gauge, Search, Settings2, X } from 'lucide-react';
import { ESTOQUE, MARCAS, fotosDe, linkWhatsapp, reais } from '../data/loja.js';
import { abrirCarro, parcela as parcelaDe } from './Detalhe.jsx';
import { TextoBlur } from './TextoBlur.jsx';

const parcela = (preco) => parcelaDe(preco);

/** Card com inclinação 3D e brilho que segue o dedo/mouse. */
function Card({ carro }) {
  const ref = useRef(null);
  const mover = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  };
  const sair = () => {
    const el = ref.current;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      className="carro-card"
    >
      <article
        ref={ref}
        className="carro-card-dentro"
        onPointerMove={mover}
        onPointerLeave={sair}
        onClick={() => abrirCarro(carro.slug)}
      >
        <motion.div layoutId={`foto-${carro.id}`} className="carro-foto">
          <img className={fotosDe(carro)[0].includes('/carros/') ? 'real' : undefined} src={fotosDe(carro)[0]} alt={`${carro.marca} ${carro.modelo} ${carro.ano}`} loading="lazy" width="820" height="420" />
          <span className="carro-tipo">{carro.tipo}</span>
          <span className="carro-abrir" aria-hidden="true">
            <Expand size={15} strokeWidth={1.8} /> Ver carro
          </span>
        </motion.div>
        <div className="carro-info">
          <span className="carro-marca">{carro.marca}</span>
          <h3 className="carro-modelo">
            <a
              href={`#carro-${carro.slug}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                abrirCarro(carro.slug);
              }}
            >
              {carro.modelo} <span className="carro-versao">{carro.versao}</span>
            </a>
          </h3>
          <ul className="carro-dados">
            <li>{carro.ano}</li>
            <li>
              <Gauge size={14} strokeWidth={1.6} aria-hidden="true" /> {carro.km.toLocaleString('pt-BR')} km
            </li>
            <li>
              <Settings2 size={14} strokeWidth={1.6} aria-hidden="true" /> {carro.cambio}
            </li>
          </ul>
          <div className="carro-precos">
            <strong className="carro-preco">{reais(carro.preco)}</strong>
            <span className="carro-parcela">ou 48x de {reais(parcela(carro.preco))}*</span>
          </div>
          <a
            className="botao botao-cheio botao-bloco"
            href={linkWhatsapp(`Olá! Tenho interesse no ${carro.marca} ${carro.modelo} ${carro.ano} (${reais(carro.preco)}) que vi no site.`)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            Tenho interesse
            <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </div>
        <span className="carro-brilho" aria-hidden="true" />
      </article>
    </motion.li>
  );
}

export function Estoque() {
  const [marca, setMarca] = useState('Todas');
  const [busca, setBusca] = useState('');
  const [todos, setTodos] = useState(false);
  const campoRef = useRef(null);
  // no celular começa com 6 carros (a lista inteira eram 12 telas de rolagem)
  const [celular] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches);

  useEffect(() => {
    const filtrar = (e) => setMarca(e.detail);
    const buscar = () => {
      setTimeout(() => campoRef.current?.focus({ preventScroll: true }), 900);
    };
    window.addEventListener('filtrar-marca', filtrar);
    window.addEventListener('abrir-busca', buscar);
    return () => {
      window.removeEventListener('filtrar-marca', filtrar);
      window.removeEventListener('abrir-busca', buscar);
    };
  }, []);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return ESTOQUE.filter((c) => (marca === 'Todas' || c.marca === marca) && (!q || `${c.marca} ${c.modelo} ${c.tipo} ${c.ano}`.toLowerCase().includes(q)));
  }, [marca, busca]);

  return (
    <section className="estoque" id="estoque" aria-labelledby="estoque-titulo">
      <div className="container">
        <span className="sobretitulo">Estoque · {ESTOQUE.length} carros · preços de exemplo</span>
        <TextoBlur id="estoque-titulo" className="titulo-secao" texto="Seu próximo carro" destaque="está aqui." />

        <div className="estoque-controles">
          <div className="estoque-chips" role="tablist" aria-label="Filtrar por marca">
            {['Todas', ...MARCAS].map((m) => (
              <button key={m} type="button" role="tab" aria-selected={marca === m} className={`chip${marca === m ? ' is-ativo' : ''}`} onClick={() => setMarca(m)}>
                {marca === m && <motion.span layoutId="chip-fundo" className="chip-fundo" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="chip-texto">{m}</span>
              </button>
            ))}
          </div>
          <label className="estoque-busca">
            <Search size={17} strokeWidth={1.7} aria-hidden="true" />
            <input ref={campoRef} type="search" placeholder="Buscar modelo, marca ou ano" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar no estoque" />
            {busca && (
              <button type="button" className="estoque-limpar" onClick={() => setBusca('')} aria-label="Limpar busca">
                <X size={15} />
              </button>
            )}
          </label>
        </div>

        <motion.ul layout className="estoque-grade">
          <AnimatePresence mode="popLayout">
            {(celular && !todos && marca === 'Todas' && !busca ? lista.slice(0, 6) : lista).map((c) => (
              <Card key={c.id} carro={c} />
            ))}
          </AnimatePresence>
        </motion.ul>
        {celular && !todos && marca === 'Todas' && !busca && lista.length > 6 && (
          <button type="button" className="botao botao-cheio estoque-mais" onClick={() => setTodos(true)}>
            Ver mais {lista.length - 6} carros
          </button>
        )}
        {lista.length === 0 && <p className="estoque-vazio">Nenhum carro encontrado. Tente outra marca ou outra busca.</p>}
        <p className="nota-pe">* Simulação com 50% de entrada e taxa de exemplo de 1,39% a.m. Clique no carro para ver a página dele.</p>
      </div>
    </section>
  );
}
