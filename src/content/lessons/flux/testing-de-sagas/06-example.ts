import { runSaga } from "redux-saga";
import { guardarPerfil } from "./sagas";

test("integracion con un interprete propio", async () => {
  const despachadas: unknown[] = [];
  const estado = { perfil: { borrador: { nombre: "Ada" } } };

  await runSaga(
    {
      dispatch: (a) => despachadas.push(a),
      getState: () => estado,
      onError: (e) => { throw e; },
    },
    guardarPerfil,
  ).toPromise();

  expect(despachadas).toContainEqual({ type: "perfil/guardado", payload: { id: "7" } });
});
