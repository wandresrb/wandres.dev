import { createEffect } from "solid-js";

// nivel de modulo: NO hay owner. Este efecto no se dispone jamas.
createEffect(() => console.log(estadoGlobal()));  // aviso en dev, fuga en prod
