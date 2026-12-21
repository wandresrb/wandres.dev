import { catchError } from "solid-js";

const valor = catchError(
  () => calcularArriesgado(),
  (err) => registrar(err), // se ejecuta si calcularArriesgado lanza
);
