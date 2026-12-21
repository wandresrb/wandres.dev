import { race, call, take, delay, all, put } from "redux-saga/effects";
import { api } from "./api";

function* cargarConLimite(id: string) {
  const resultado = yield race({
    datos: call(api.getUsuario, id),
    plazo: delay(5000),
    abortado: take("usuario/cancelar"),
  });
  if (resultado.plazo) yield put({ type: "usuario/timeout" });
  else if (resultado.abortado) yield put({ type: "usuario/abortado" });
  else yield put({ type: "usuario/exito", payload: resultado.datos });
}

function* pantallaInicial() {
  // abanico: los tres a la vez, y si uno falla se cancelan los otros dos
  const [perfil, avisos, ajustes] = yield all([
    call(api.getPerfil),
    call(api.getAvisos),
    call(api.getAjustes),
  ]);
  yield put({ type: "inicio/listo", payload: { perfil, avisos, ajustes } });
}
