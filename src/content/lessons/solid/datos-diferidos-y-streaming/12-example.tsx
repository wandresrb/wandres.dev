import { ErrorBoundary, Suspense } from "solid-js";

<ErrorBoundary fallback={<ErrorResenas />}>
  <Suspense fallback={<EsqueletoResenas />}>
    <ListaResenas resenas={resenas()} />
  </Suspense>
</ErrorBoundary>
