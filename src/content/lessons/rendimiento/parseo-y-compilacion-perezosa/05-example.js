// Coste diferido: no se paga hasta la primera llamada real
let tabla = null;

export function convertir(v, de, a) {
  tabla ??= construirTablaDeConversiones();
  return tabla[`${de}:${a}`];
}
