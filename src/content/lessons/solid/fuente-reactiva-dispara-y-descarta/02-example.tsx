const [q, setQ] = createSignal("");
const [pagina, setPagina] = createSignal(1);

// la fuente es un objeto derivado de dos signals
const [resultados] = createResource(
  () => ({ q: q(), pagina: pagina() }),
  ({ q, pagina }) => buscar(q, pagina)
);
// cambiar q() o pagina() recomputa la fuente y re-dispara la busqueda
