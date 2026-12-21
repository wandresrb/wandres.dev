import { lazy, Suspense } from "solid-js";

// El editor pesado no entra en el bundle inicial: se carga al mostrarlo
const Editor = lazy(() => import("./Editor"));

<Suspense fallback={<Esqueleto />}>
  <Show when={editando()}>
    <Editor />
  </Show>
</Suspense>
