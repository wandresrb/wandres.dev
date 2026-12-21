const [pagina, setPagina] = createSignal(1);

const [lista] = createResource(pagina, async (p, info) => {
  const previa = info.value ?? [];  // el ultimo valor resuelto, o vacio la primera vez
  const recarga = info.refetching;  // true si vino de refetch; false si del cambio de fuente
  const res = await fetch(`/api/items?pagina=${p}`);
  const nuevos = await res.json();
  // acumula para scroll infinito, o reemplaza segun el caso
  return recarga ? nuevos : [...previa, ...nuevos];
});
