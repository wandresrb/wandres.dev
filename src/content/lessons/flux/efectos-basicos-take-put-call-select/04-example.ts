import { take, call, put, fork } from "redux-saga/effects";
import { api } from "./api";

// Una conversacion completa, leida de arriba abajo.
function* flujoDeCompra() {
  while (true) {
    yield take("carrito/pagar");                       // espera aqui
    yield put({ type: "dialogo/abrir" });
    const r: { type: string } = yield take(["dialogo/aceptar", "dialogo/cancelar"]);
    if (r.type === "dialogo/cancelar") continue;       // vuelve al principio
    yield call(api.cobrar);
    yield put({ type: "carrito/pagado" });
  }
}

// takeEvery no es magia: es este bucle con fork no bloqueante.
function* takeEveryCasero(patron: string, worker: (a: any) => Generator) {
  while (true) {
    const accion = yield take(patron);
    yield fork(worker, accion);
  }
}
