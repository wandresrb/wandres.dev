// Deshacer no es aplicar la inversa sobre el estado actual
const original    = { tipo: "insertar", pos: 3, texto: "hola", id: "op42" };
const inversaCruda = { tipo: "borrar", pos: 3, largo: 4 };
// Si entre medias llegaron operaciones concurrentes, la posicion 3 ya no es la suya:
// hay que excluir esas operaciones del contexto, invertir, y volver a incluirlas.
