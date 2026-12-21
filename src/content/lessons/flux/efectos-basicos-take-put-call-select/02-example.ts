import { call, put, select, take } from "redux-saga/effects";
import { api } from "./api";

function* guardarPerfil() {
  // select: una foto del estado en este instante exacto
  const borrador: { nombre: string } = yield select((s: any) => s.perfil.borrador);
  yield put({ type: "perfil/guardando" });
  try {
    // call: se suspende aqui hasta que el interprete resuelve la promesa
    const guardado: { id: string } = yield call(api.guardarPerfil, borrador);
    yield put({ type: "perfil/guardado", payload: guardado });
  } catch (e) {
    yield put({ type: "perfil/error", payload: String(e) });
  }
}
