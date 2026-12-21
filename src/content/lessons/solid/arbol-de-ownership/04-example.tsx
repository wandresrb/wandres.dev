import { createEffect, createMemo } from "solid-js";

function Panel() {
  // owner activo: el del componente Panel
  const doble = createMemo(() => base() * 2); // hijo del owner de Panel

  createEffect(() => {          // hijo del owner de Panel
    createEffect(() => {        // NIETO: hijo del efecto exterior
      registrar(doble());
    });
  });

  return <div>{doble()}</div>;
}
