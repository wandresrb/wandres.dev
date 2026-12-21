// Patron manual: una senal escribible que se resetea al cambiar la fuente
function senalEnlazada(fuente, calcular) {
  const local = senal(calcular(fuente()));
  efecto(() => { const v = fuente(); local.set(calcular(v)); });
  return local;
}
