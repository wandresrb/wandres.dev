// ~/routes/productos/[id].tsx  (detalle)
import type { RouteDefinition } from "@solidjs/router";
import { createAsync, useParams } from "@solidjs/router";
import { Suspense } from "solid-js";
import { getProducto, getResenas } from "~/lib/productos";

export const route = {
  preload({ params }) {
    void getProducto(params.id);      // critico
    void getResenas(params.id);       // diferido: streameara
  },
} satisfies RouteDefinition;

export default function Detalle() {
  const params = useParams();
  const producto = createAsync(() => getProducto(params.id), { deferStream: true });
  const resenas = createAsync(() => getResenas(params.id));
  return (
    <Suspense fallback={<EsqueletoDetalle />}>
      <h1>{producto()?.nombre}</h1>
      <p>{producto()?.precio}</p>
      <Suspense fallback={<EsqueletoResenas />}>
        <ListaResenas resenas={resenas()} />
      </Suspense>
    </Suspense>
  );
}
