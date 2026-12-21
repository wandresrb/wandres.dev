import { catchError, createMemo } from "solid-js";

const config = createMemo(() =>
  catchError(
    () => parsear(entrada()),   // puede lanzar si la entrada es invalida
    (err) => reportar(err),     // corre si lanza; el error queda consumido
  ) ?? CONFIG_POR_DEFECTO,       // catchError devolvio undefined al fallar
);
