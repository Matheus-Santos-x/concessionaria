/** Foto do carro do destaque, com o fundo já recortado. */
export function FotoCarro({ nome, rotulo }) {
  const base = `${import.meta.env.BASE_URL}img/destaque/${nome}`;
  return (
    <div className="foto-carro">
      <picture>
        <source media="(max-width: 760px)" srcSet={`${base}-cel.webp`} />
        <img src={`${base}.webp`} alt={rotulo} width="1545" height="785" fetchpriority="high" decoding="async" />
      </picture>
    </div>
  );
}
