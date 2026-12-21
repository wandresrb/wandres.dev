// Conceptual: lo que el compilador produce por fila
const molde = template(`<tr><td></td><td><a></a></td></tr>`);
const fila = molde.cloneNode(true);        // DOM real, sin VDOM
const celdaId = fila.firstChild;
effect(() => (celdaId.textContent = fila.id));  // toca solo esta celda
