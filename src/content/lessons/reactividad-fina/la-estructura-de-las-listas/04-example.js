// fuente: observadores[] y observadorSlots[]
// computacion: fuentes[] y fuenteSlots[]

function seguir(fuente) {
  if (!Observador) return;
  const hueco = fuente.observadores ? fuente.observadores.length : 0;
  (Observador.fuentes ??= []).push(fuente);
  (Observador.fuenteSlots ??= []).push(hueco);
  (fuente.observadores ??= []).push(Observador);
  (fuente.observadorSlots ??= []).push(Observador.fuentes.length - 1);
}
