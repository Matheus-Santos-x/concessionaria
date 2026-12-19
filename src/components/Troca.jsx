import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { MARCAS, linkWhatsapp } from '../data/loja.js';
import { TextoBlur } from './TextoBlur.jsx';

const ANOS = ['2024 ou mais novo', '2021 a 2023', '2017 a 2020', '2016 ou mais antigo'];
const KMS = ['Até 30 mil km', '30 a 60 mil km', '60 a 100 mil km', 'Mais de 100 mil km'];

/** Avaliação da troca em 3 toques: marca → ano → km → WhatsApp com tudo escrito. */
export function Troca() {
  const [passo, setPasso] = useState(0);
  const [resp, setResp] = useState({ marca: '', ano: '', km: '' });
  const perguntas = [
    { chave: 'marca', titulo: 'Qual a marca do seu carro?', opcoes: [...MARCAS, 'Outra'] },
    { chave: 'ano', titulo: 'De que ano ele é?', opcoes: ANOS },
    { chave: 'km', titulo: 'Quanto ele já rodou?', opcoes: KMS },
  ];
  const escolher = (chave, v) => {
    setResp((r) => ({ ...r, [chave]: v }));
    setPasso((p) => p + 1);
  };
  const texto = `Olá! Quero avaliar meu carro na troca: ${resp.marca}, ${resp.ano}, ${resp.km}.`;

  return (
    <section className="troca" id="troca" aria-labelledby="troca-titulo">
      <div className="container troca-grade">
        <div>
          <span className="sobretitulo sobretitulo--claro">Seu carro vale entrada</span>
          <TextoBlur id="troca-titulo" className="titulo-secao titulo-claro" texto="Avalie seu carro" destaque="em 3 toques." />
          <p className="texto-secao texto-claro">Responda três perguntas e mande para a gente pelo WhatsApp. A proposta vem com o valor de troca.</p>
        </div>

        <div className="troca-painel">
          <div className="troca-progresso" aria-hidden="true">
            <span style={{ transform: `scaleX(${Math.min(1, passo / 3)})` }} />
          </div>
          <AnimatePresence mode="wait">
            {passo < 3 ? (
              <motion.div
                key={passo}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="troca-passo">Passo {passo + 1} de 3</p>
                <h3 className="troca-pergunta">{perguntas[passo].titulo}</h3>
                <div className="troca-opcoes">
                  {perguntas[passo].opcoes.map((o) => (
                    <button key={o} type="button" className={`troca-opcao${resp[perguntas[passo].chave] === o ? ' is-ativo' : ''}`} onClick={() => escolher(perguntas[passo].chave, o)}>
                      {o}
                    </button>
                  ))}
                </div>
                {passo > 0 && (
                  <button type="button" className="troca-voltar" onClick={() => setPasso((p) => p - 1)}>
                    <ArrowLeft size={15} /> Voltar
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div key="fim" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
                <span className="troca-ok">
                  <Check size={22} strokeWidth={2.2} />
                </span>
                <h3 className="troca-pergunta">Pronto! Confira e envie:</h3>
                <ul className="troca-resumo">
                  <li>{resp.marca}</li>
                  <li>{resp.ano}</li>
                  <li>{resp.km}</li>
                </ul>
                <a className="botao botao-cheio botao-bloco" href={linkWhatsapp(texto)} target="_blank" rel="noopener noreferrer">
                  Enviar pelo WhatsApp
                  <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
                </a>
                <button type="button" className="troca-voltar" onClick={() => setPasso(0)}>
                  <ArrowLeft size={15} /> Recomeçar
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
