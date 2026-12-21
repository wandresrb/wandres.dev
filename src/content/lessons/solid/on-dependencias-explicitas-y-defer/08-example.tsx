import { createMemo } from "solid-js";

// se recalcula solo cuando cambia filtro; lee orden sin depender de el
const vista = createMemo(
  on(filtro, () => aplicar(filtro(), items(), orden()))
);
