import { useEffect, useRef, useState } from 'react';
import { animate } from 'motion';
import { ArrowUpRight } from 'lucide-react';
import { linkWhatsapp, reais } from '../data/loja.js';
import { TextoBlur } from './TextoBlur.jsx';

const TAXA = 0.0139; // taxa de exemplo ao mês
const PRAZOS = [12, 24, 36, 48, 60];

function Numero({ valor }) {
  const ref = useRef(null);
  const atual = useRef(valor);
  useEffect(() => {
    const ctrl = animate(atual.current, valor, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        atual.current = v;
        if (ref.current) ref.current.textContent = reais(v);
      },
    });
    return () => ctrl.stop();
  }, [valor]);
  return <span ref={ref}>{reais(valor)}</span>;
}

/** Simulador de parcelas: barras de preço e entrada, prazos em botões, parcela animando. */
export function Simulador() {
  const [preco, setPreco] = useState(189900);
  const [entrada, setEntrada] = useState(40);
  const [prazo, setPrazo] = useState(48);
  const financiado = preco * (1 - entrada / 100);
  const parcela = Math.round((financiado * TAXA) / (1 - Math.pow(1 + TAXA, -prazo)));
  const vel = Math.min(1, parcela / 9000);

  return (
    <section className="simulador" id="simular" aria-labelledby="simular-titulo">
      <div className="container simulador-grade">
        <div>
          <span className="sobretitulo">Simulador · estimativa</span>
          <TextoBlur id="simular-titulo" className="titulo-secao" texto="Quanto fica" destaque="por mês?" />
          <p className="texto-secao">Mexa nas barras e veja a parcela mudar na hora. É uma estimativa para você planejar; a condição final depende da análise de crédito.</p>
        </div>

        <div className="simulador-painel" style={{ '--vel': vel }}>
          <div className="simulador-resultado">
            <span className="simulador-rotulo">Parcela estimada</span>
            <strong className="simulador-parcela">
              <Numero valor={parcela} />
            </strong>
            <span className="simulador-detalhe">
              {prazo}x · entrada de {reais(preco * (entrada / 100))}
            </span>
            <div className="simulador-velocimetro" aria-hidden="true">
              <span />
            </div>
          </div>

          <label className="faixa-controle">
            <span className="faixa-topo">
              <span>Valor do carro</span>
              <strong>{reais(preco)}</strong>
            </span>
            <input type="range" min="50000" max="600000" step="5000" value={preco} onChange={(e) => setPreco(Number(e.target.value))} style={{ '--p': `${((preco - 50000) / 550000) * 100}%` }} />
          </label>
          <label className="faixa-controle">
            <span className="faixa-topo">
              <span>Entrada</span>
              <strong>{entrada}%</strong>
            </span>
            <input type="range" min="0" max="80" step="5" value={entrada} onChange={(e) => setEntrada(Number(e.target.value))} style={{ '--p': `${(entrada / 80) * 100}%` }} />
          </label>
          <div className="simulador-prazos" role="radiogroup" aria-label="Número de parcelas">
            {PRAZOS.map((p) => (
              <button key={p} type="button" role="radio" aria-checked={prazo === p} className={`chip${prazo === p ? ' is-ativo is-cheio' : ''}`} onClick={() => setPrazo(p)}>
                <span className="chip-texto">{p}x</span>
              </button>
            ))}
          </div>
          <a
            className="botao botao-cheio botao-bloco"
            href={linkWhatsapp(`Olá! Fiz uma simulação no site: carro de ${reais(preco)}, entrada de ${entrada}% e ${prazo}x de cerca de ${reais(parcela)}. Pode me ajudar?`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Quero essa condição
            <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
          </a>
          <p className="nota-pe">Taxa de exemplo: 1,39% ao mês. Valores ilustrativos, sujeitos a aprovação de crédito.</p>
        </div>
      </div>
    </section>
  );
}
