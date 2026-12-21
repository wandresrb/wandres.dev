import { race, take, call, put } from "redux-saga/effects";

function* procesoDePantalla(id: string) {
  yield race({
    trabajo: call(sincronizar, id),
    salida: take("pantalla/desmontada"), // gana esta y el trabajo se cancela
  });
  yield put({ type: "pantalla/apagada", payload: id });
}
