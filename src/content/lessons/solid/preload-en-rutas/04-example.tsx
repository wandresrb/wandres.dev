// ~/routes/productos/[id].tsx
import type { RouteDefinition } from "@solidjs/router";
import { createAsync, useParams } from "@solidjs/router";
import { getProducto } from "~/lib/productos";

export const route = {
  preload({ params }) {
    void getProducto(params.id); // dispara la query, NO la espera
  },
} satisfies RouteDefinition;

export default function Detalle() {
  const params = useParams();
  const producto = createAsync(() => getProducto(params.id)); // relee la cache caliente
  return (
    <Suspense fallback={<Esqueleto />}>
      <h1>{producto()?.nombre}</h1>
    </Suspense>
  );
}
