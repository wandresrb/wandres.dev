const [estilo, eventos, resto] = splitProps(
  props,
  ["class", "style"],        // grupo 1: presentación
  ["onClick", "onFocus"],    // grupo 2: comportamiento
);
// estilo.class, eventos.onClick, {...resto} — tres proxies vivos
