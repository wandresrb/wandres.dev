// Un arbol es un mapa: hijo -> padre. La raiz no tiene entrada.
const padre = new Map([
  ["notas.md",   "Proyecto"],
  ["Proyecto",   "Documentos"],
  ["Documentos", "raiz"],
  ["Imagenes",   "raiz"],
]);

// Mover es una sola escritura sobre una sola clave.
function mover(hijo, nuevoPadre) {
  padre.set(hijo, nuevoPadre);
}
