function diffLista(viejos, nuevos) {
  const indice = new Map(viejos.map((n, i) => [n.props.clave, { n, i }]));
  const parches = [];
  nuevos.forEach((nuevo, j) => {
    const previo = indice.get(nuevo.props.clave);
    if (!previo) { parches.push({ op: 'crear', pos: j, nodo: nuevo }); return; }
    indice.delete(nuevo.props.clave);
    if (previo.i !== j) parches.push({ op: 'mover', de: previo.i, a: j });
    parches.push(...diff(previo.n, nuevo));
  });
  for (const { i } of indice.values()) parches.push({ op: 'borrar', pos: i });
  return parches;
}
