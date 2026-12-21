// Lo que escribes
function Panel({ elementos, filtro }) {
  const visibles = elementos.filter(e => e.tipo === filtro);
  const total = visibles.reduce((s, e) => s + e.precio, 0);
  return <Lista datos={visibles} total={total} />;
}

// La forma de lo que se genera, muy esquematizada
function Panel({ elementos, filtro }) {
  const c = usarCache(4);
  let visibles;
  if (c[0] !== elementos || c[1] !== filtro) {
    visibles = elementos.filter(e => e.tipo === filtro);
    c[0] = elementos; c[1] = filtro; c[2] = visibles;
  } else visibles = c[2];
  // ... lo mismo para total y para el elemento resultante
}
