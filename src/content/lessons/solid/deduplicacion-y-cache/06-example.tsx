import { createAsync } from "@solidjs/router";
import { Suspense } from "solid-js";

function Perfil(props: { id: string }) {
  const usuario = createAsync(() => getUsuario(props.id));
  return (
    <Suspense fallback={<Cargando />}>
      <h1>{usuario()?.nombre}</h1>
    </Suspense>
  );
}
