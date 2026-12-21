import { call, put, take, cancelled, cancel, fork, delay } from "redux-saga/effects";
import { api } from "./api";

function* sincronizar(id: string) {
  try {
    while (true) {
      const datos: unknown = yield call(api.sondear, id);
      yield put({ type: "sync/datos", payload: datos });
      yield delay(5000);
    }
  } finally {
    // Se ejecuta siempre: fin normal, error o cancelacion.
    yield call(api.cerrarSesionDeSondeo, id);
    if (yield cancelled()) {
      // Solo cuando el final fue abortado desde fuera.
      yield put({ type: "sync/cancelado", payload: id });
    }
  }
}

function* controlador() {
  const tarea = yield fork(sincronizar, "7");
  yield take("sync/detener");
  yield cancel(tarea); // el finally de sincronizar corre ahora
}
