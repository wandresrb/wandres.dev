// Un memo que depende de algo async queda pendiente sin que tu lo marques:
// hereda el estado del nodo, igual que heredaria un cambio de valor.
const items = createAsync(() => cargarItems());
const total = createMemo(() => items().reduce((a, b) => a + b.precio, 0));
// mientras items no llegue, total esta pendiente y su lectura suspende
