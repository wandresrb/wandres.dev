import { createRoot, createEffect } from "solid-js";

const dispose = createRoot((dispose) => {
  createEffect(() => sincronizar(estado()));
  return dispose;               // controlas tu la destruccion del ambito
});

// mas tarde, cuando ya no lo necesites:
dispose();                      // corre todas las limpiezas del subarbol
