// Guarda a instância do Lenis para os botões que levam a uma seção
let lenis = null;
export const guardarLenis = (l) => { lenis = l; };
export function irPara(alvo) {
  const el = typeof alvo === 'string' ? document.querySelector(alvo) : alvo;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, offset: -10, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: 'smooth' });
}

/** Rola até uma posição (px) de forma macia; devolve false se não houver Lenis */
export function rolarAte(y, { duracao = 2.4 } = {}) {
  if (lenis) {
    lenis.scrollTo(y, { duration: duracao, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
    return true;
  }
  window.scrollTo({ top: y, behavior: 'smooth' });
  return false;
}
