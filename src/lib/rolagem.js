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
export function rolarAte(y, { duracao = 2.4, linear = false, aoFim } = {}) {
  if (lenis) {
    lenis.scrollTo(y, {
      duration: duracao,
      easing: linear ? (t) => t : (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      onComplete: aoFim,
    });
    return true;
  }
  window.scrollTo({ top: y, behavior: 'smooth' });
  aoFim?.();
  return false;
}


// Página do carro aberta por cima: o site de trás não rola
export function pararRolagem() {
  lenis?.stop();
  document.documentElement.classList.add('rolagem-parada');
}
export function voltarRolagem() {
  document.documentElement.classList.remove('rolagem-parada');
  lenis?.start();
}
