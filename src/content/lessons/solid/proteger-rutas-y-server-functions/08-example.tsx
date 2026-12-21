// src/routes/panel.tsx
import { createAsync, type RouteDefinition } from "@solidjs/router";
import { For, Suspense } from "solid-js";
import { getPanel } from "~/lib/panel";

export const route = {
  preload: () => getPanel(),            // dispara el guardia antes de renderizar
} satisfies RouteDefinition;

export default function Panel() {
  const panel = createAsync(() => getPanel());
  return (
    <Suspense fallback={<p>Cargando panel…</p>}>
      <For each={panel()?.items}>{(i) => <li>{i.nombre}</li>}</For>
    </Suspense>
  );
}
