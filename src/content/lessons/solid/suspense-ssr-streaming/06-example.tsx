import { createAsync } from "@solidjs/router";
import { Suspense } from "solid-js";

function Ficha(props: { id: string }) {
  const dato = createAsync(() => obtenerFicha(props.id)); // se serializa solo
  return (
    <Suspense fallback={<Esqueleto />}>
      <h1>{dato()?.titulo}</h1>
    </Suspense>
  );
}
