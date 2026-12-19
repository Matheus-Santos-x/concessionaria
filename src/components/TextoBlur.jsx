import { useEffect, useRef } from 'react';

/**
 * Título que entra letra por letra: cada letra sai do desfoque e sobe, 18 ms depois da anterior.
 * Quando o título sai da tela, o efeito volta, e anima de novo na próxima vez (como na MOVA).
 */
export function TextoBlur({ as: Tag = 'h2', texto, destaque, className = '', id }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-in', e.isIntersecting), {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.2,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  let i = 0;
  const palavras = (t, em) =>
    t.split(' ').map((p, k) => (
      <span key={`${em}-${k}`}>
        <span className={`tb-p${em ? ' tb-em' : ''}`} aria-hidden="true">
          {p.split('').map((c) => (
            <span key={i} className="tb-l" style={{ '--i': i++ }}>
              {c}
            </span>
          ))}
        </span>{' '}
      </span>
    ));
  return (
    <Tag ref={ref} id={id} className={`texto-blur ${className}`}>
      <span className="sr-only">
        {texto} {destaque}
      </span>
      {palavras(texto, false)}
      {destaque && palavras(destaque, true)}
    </Tag>
  );
}
