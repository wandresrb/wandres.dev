// empuje ansioso: cada dependiente se recalcula y propaga al instante
function notificar(nodo) {
  for (const dep of nodo.dependientes) {
    dep.recalcular()   // usa los valores que haya AHORA, viejos o nuevos
    notificar(dep)     // y sigue en profundidad
  }
}
// precio.dependientes = [subtotal, iva]
// subtotal propaga a total ANTES de que iva se toque: total corre dos veces
