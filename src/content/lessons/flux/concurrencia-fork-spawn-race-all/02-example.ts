import { fork, spawn, call, join, delay } from "redux-saga/effects";

// Bifurcacion atada: si esta cae, arrastra al padre.
function* principal() {
  const tarea = yield fork(sincronizarCarrito);
  yield call(hacerOtraCosa);
  yield join(tarea); // recoge el resultado cuando convenga
}

// Bifurcacion desatada y auto reparable: aislamiento de fallos.
function* supervisar(saga: () => Generator) {
  yield spawn(function* () {
    while (true) {
      try {
        yield call(saga);
        break;
      } catch (e) {
        yield delay(1000); // reintenta sin tumbar a nadie
      }
    }
  });
}
