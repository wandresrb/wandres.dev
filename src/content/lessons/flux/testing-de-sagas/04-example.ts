import { expectSaga } from "redux-saga-test-plan";
import { call } from "redux-saga/effects";
import { api } from "./api";
import { guardarPerfil } from "./sagas";
import { reducerPerfil } from "./slice";

test("al guardar, el estado acaba en guardado", () =>
  expectSaga(guardarPerfil)
    .withReducer(reducerPerfil)
    .provide([[call(api.guardarPerfil, { nombre: "Ada" }), { id: "7" }]])
    .put({ type: "perfil/guardado", payload: { id: "7" } })
    .hasFinalState({ estado: "guardado", id: "7" })
    .run());
