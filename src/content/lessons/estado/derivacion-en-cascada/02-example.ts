const items = createSignal([]);                 // raiz: estado fuente
const filtro = createSignal("activos");          // raiz: estado fuente
const visibles = createMemo(() => items().filter(coincide(filtro())));       // nodo 1
const total = createMemo(() => visibles().reduce((s, i) => s + i.precio, 0)); // nodo 2 sobre el 1
const etiqueta = createMemo(() => `${visibles().length} por ${moneda(total())}`); // nodo 3 sobre 1 y 2
