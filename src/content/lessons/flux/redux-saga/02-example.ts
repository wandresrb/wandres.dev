import { call, put, takeLatest } from "redux-saga/effects";
import { api } from "./api";

function* cargarUsuario(accion: { type: string; payload: string }) {
  try {
    const datos: { nombre: string } = yield call(api.getUsuario, accion.payload);
    yield put({ type: "usuario/exito", payload: datos }); // put: describe un dispatch
  } catch (e) {
    yield put({ type: "usuario/error", payload: String(e) });
  }
}

export function* watcherUsuario() {
  // takeLatest cancela el worker anterior si llega otra peticion
  yield takeLatest("usuario/pedir", cargarUsuario);
}
