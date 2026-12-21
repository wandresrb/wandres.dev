import { createEffect, on } from "solid-js";

function Filtro(props: { consulta: string }) {
  createEffect(
    on(
      () => props.consulta,
      (consulta, anterior) => {
        // NO corre al montar; solo cuando props.consulta cambia
        buscar(consulta, { desde: anterior });
      },
      { defer: true }
    )
  );
  return <div>...</div>;
}
