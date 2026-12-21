// Correcto para varios elementos: un solo recalculo forzado.
const nodos = datos.map(crearNodo);
lista.append(...nodos);

getComputedStyle(lista).opacity;   // una sola vez

for (const n of nodos) n.classList.add('visible');
