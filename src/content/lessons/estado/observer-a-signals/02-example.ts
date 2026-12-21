// Manual: hay que suscribir a mano y acordarse de limpiar
function recalcular() {
  total.set(precio.get() * cantidad.get());
}
precio.subscribe({ update: recalcular });
cantidad.subscribe({ update: recalcular });
// si mañana el total pasa a depender de un descuento,
// DEBES acordarte de suscribir recalcular también a ese tercer signal
