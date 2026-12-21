import { takeEvery, takeLatest, takeLeading, debounce, throttle } from "redux-saga/effects";

export function* watchers() {
  // acumulativo e idempotente: que corran todos
  yield takeEvery("analitica/evento", registrarEvento);
  // el resultado sustituye al anterior: solo el ultimo es valido
  yield takeLatest("busqueda/consultar", buscar);
  // accion no idempotente: ignora los clics repetidos mientras trabaja
  yield takeLeading("pedido/confirmar", confirmarPedido);
  // ruido de teclado: espera a que pare
  yield debounce(300, "busqueda/teclear", sugerir);
  // evento continuo: uno por ventana
  yield throttle(1000, "scroll/movido", medirPosicion);
}
