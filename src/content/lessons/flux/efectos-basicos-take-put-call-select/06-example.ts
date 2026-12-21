import { call, put, take } from "redux-saga/effects";

// Fragmento reutilizable: se inlinea en el guion del padre.
function* pedirConfirmacion(mensaje: string) {
  yield put({ type: "dialogo/abrir", payload: mensaje });
  const r: { type: string } = yield take(["dialogo/aceptar", "dialogo/cancelar"]);
  return r.type === "dialogo/aceptar";
}

function* borrarElemento(id: string) {
  const confirmado: boolean = yield* pedirConfirmacion("Seguro?"); // delegacion: sin efecto intermedio
  if (!confirmado) return;
  yield call(purgar, id); // unidad aislable: un solo paso en el test del padre
  yield put({ type: "lista/borrado", payload: id });
}
