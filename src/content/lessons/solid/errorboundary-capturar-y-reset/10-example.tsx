import { createResource, Suspense, ErrorBoundary } from "solid-js";

function Perfil(props: { id: string }) {
  const [usuario] = createResource(() => props.id, cargarUsuario);
  return (
    <ErrorBoundary
      fallback={(err, reset) => (
        <button onClick={reset}>Reintentar tras {err.message}</button>
      )}
    >
      <Suspense fallback={<Cargando />}>
        <h1>{usuario()?.nombre}</h1>
      </Suspense>
    </ErrorBoundary>
  );
}
