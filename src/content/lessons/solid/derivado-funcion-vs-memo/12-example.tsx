const normalizar = (s: string) => s.trim().toLowerCase(); // funcion, no memo

const busqueda = createMemo(() => {
  const q = normalizar(consulta()); // se inyecta en el rastreo del memo
  return items().filter((i) => normalizar(i.nombre).includes(q));
});
