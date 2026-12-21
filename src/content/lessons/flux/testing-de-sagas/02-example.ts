import { call, put, select } from "redux-saga/effects";
import { api } from "./api";
import { guardarPerfil } from "./sagas";

test("guarda el perfil y anuncia el exito", () => {
  const gen = guardarPerfil();
  const borrador = { nombre: "Ada" };

  // La saga solo describe: comparamos objetos planos.
  expect(gen.next().value).toEqual(select(seleccionarBorrador));
  expect(gen.next(borrador).value).toEqual(put({ type: "perfil/guardando" }));
  expect(gen.next().value).toEqual(call(api.guardarPerfil, borrador));

  // Inyectamos una respuesta falsa sin tocar la red.
  expect(gen.next({ id: "7" }).value).toEqual(put({ type: "perfil/guardado", payload: { id: "7" } }));
  expect(gen.next().done).toBe(true);
});

test("la rama de error no necesita provocar un fallo real", () => {
  const gen = guardarPerfil();
  gen.next(); gen.next({ nombre: "Ada" }); gen.next();
  // throw inyecta el error en el punto suspendido: entra en el catch de la saga.
  expect(gen.throw(new Error("500")).value).toEqual(put({ type: "perfil/error", payload: "Error: 500" }));
});
