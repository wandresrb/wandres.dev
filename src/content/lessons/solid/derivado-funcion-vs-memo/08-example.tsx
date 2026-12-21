// La referencia estable del memo evita que el For remonte filas:
const visibles = createMemo(() => items().filter((i) => i.activo));
<For each={visibles()}>{(i) => <Fila dato={i} />}</For>
