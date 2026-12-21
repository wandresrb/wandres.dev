// Solid: un signal es un valor de runtime; vive y viaja en cualquier modulo .ts
export function crearContador(inicial = 0) {
  const [n, setN] = createSignal(inicial);
  return { n, incr: () => setN((x) => x + 1) }; // se exporta, se pasa, se compone
}
// Svelte: $state solo existe dentro de la compilacion de un .svelte;
// no puedes exportar una rune cruda desde un modulo .ts y reusarla igual.
