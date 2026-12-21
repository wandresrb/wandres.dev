// Una función crearía un array nuevo cada vez que el For lo lee,
// forzando reconciliaciones inútiles. El memo estabiliza la referencia:
const visibles = createMemo(() => items().filter((i) => i.activo));

<For each={visibles()}>{(i) => <Fila dato={i} />}</For>
