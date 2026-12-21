// El cuerpo corre en cada cambio de fuente;
// equals solo decide si el nuevo valor sale del nodo.
const m = createMemo(() => calculoCaro(x()), undefined, {
  equals: (a, b) => a.hash === b.hash,
});
