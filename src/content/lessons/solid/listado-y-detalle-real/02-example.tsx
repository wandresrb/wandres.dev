// ~/routes/productos.tsx  (layout: lista + hueco de detalle)
import type { RouteDefinition } from "@solidjs/router";
import { createAsync, useIsRouting, A } from "@solidjs/router";
import { Suspense, For } from "solid-js";
import { getProductos } from "~/lib/productos";

export const route = {
  preload: () => void getProductos(),
} satisfies RouteDefinition;

export default function ProductosLayout(props) {
  const productos = createAsync(() => getProductos());
  const navegando = useIsRouting();
  return (
    <div class="maestro-detalle" classList={{ navegando: navegando() }}>
      <aside>
        <Suspense fallback={<EsqueletoLista />}>
          <For each={productos()}>
            {(p) => <A href={`/productos/${p.id}`}>{p.nombre}</A>}
          </For>
        </Suspense>
      </aside>
      <main>{props.children}</main>
    </div>
  );
}
