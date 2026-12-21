import { createResource, Suspense, ErrorBoundary } from "solid-js";

<ErrorBoundary fallback={(err) => <p>Falló: {err.message}</p>}>
  <Suspense fallback={<Spinner />}>
    <Perfil id={id()} />
  </Suspense>
</ErrorBoundary>;
