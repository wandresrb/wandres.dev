// Orden de hermanos del lado derecho en FugueMax.
// La tecnica procede del Yjs modificado de Seph Gentle.
function compararHermanosDerechos(a, b, orden) {
  const oa = orden.indiceDe(a.origenDerecho);
  const ob = orden.indiceDe(b.origenDerecho);
  if (oa !== ob) return ob - oa; // orden inverso de los origenes derechos
  return a.id < b.id ? -1 : 1;   // desempate por identificador
}
