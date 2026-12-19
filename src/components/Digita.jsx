/**
 * Texto que "se digita" letra por letra quando o pai ganha a classe .is-revelado.
 * inicio e vel em segundos. O texto inteiro fica para leitores de tela (aria-label);
 * as letras soltas são só visuais.
 */
export const fimDe = (texto, inicio, vel) => inicio + texto.length * vel;

export function Digita({ texto, inicio = 0, vel = 0.04, cursor = true, fica = false, className = '' }) {
  const fim = fimDe(texto, inicio, vel);
  return (
    <span
      className={`dg${cursor ? ' dg--cursor' : ''} ${className}`}
      aria-label={texto}
      role="text"
      style={{ '--v': `${(vel * 1.6).toFixed(3)}s` }}
    >
      {[...texto].map((c, i) => (
        <span key={i} aria-hidden="true" style={{ '--d': `${(inicio + i * vel).toFixed(3)}s` }}>
          {c}
        </span>
      ))}
      {cursor && fica && (
        <i
          className="dg-cursor dg-cursor--fica"
          aria-hidden="true"
          style={{ '--ini': `${fim.toFixed(3)}s` }}
        />
      )}
    </span>
  );
}
