import { Suspense, ErrorBoundary, createResource } from "solid-js";

function Panel(props: { id: string }) {
  const [datos] = createResource(() => props.id, cargar);
  return (
    <ErrorBoundary fallback={(err, reset) => <Fallo err={err} onReset={reset} />}>
      <Suspense fallback={<Esqueleto />}>
        <Vista datos={datos()} /> {/* pendiente suspende, error lanza */}
      </Suspense>
    </ErrorBoundary>
  );
}
