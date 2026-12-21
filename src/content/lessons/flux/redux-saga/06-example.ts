import { all, fork } from "redux-saga/effects";
import { watcherUsuario } from "./usuario";
import { watcherBusqueda } from "./busqueda";

// La root saga: un unico arranque que bifurca todos los watchers en paralelo.
export function* rootSaga() {
  yield all([fork(watcherUsuario), fork(watcherBusqueda)]);
}
