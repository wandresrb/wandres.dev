import { createAsync } from "@solidjs/router";
import { Suspense } from "solid-js";
import { getProducto } from "~/lib/productos";

function Ficha(props: { id: string }) {
  const producto = createAsync(() => getProducto(props.id));
  return (
    <Suspense fallback={<Esqueleto />}>
      <h1>{producto()?.nombre}</h1>
      <p>{producto()?.precio}</p>
    </Suspense>
  );
}
