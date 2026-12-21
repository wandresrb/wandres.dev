import { call, put, race, delay, take } from "redux-saga/effects";
import { api } from "./api";

function* cargarConTimeout(id: string) {
  // race: corre ambos y gana el primero; el perdedor se cancela solo
  const { datos, timeout } = yield race({
    datos: call(api.getUsuario, id),
    timeout: delay(5000),
  });
  yield put(timeout ? { type: "usuario/timeout" } : { type: "usuario/exito", payload: datos });
}

function* flujoConfirmacion() {
  yield put({ type: "dialogo/abrir" });
  // take: pausa hasta que llegue exactamente una de estas acciones
  const respuesta: { type: string } = yield take(["dialogo/aceptar", "dialogo/cancelar"]);
  if (respuesta.type === "dialogo/aceptar") yield call(api.confirmar);
}
