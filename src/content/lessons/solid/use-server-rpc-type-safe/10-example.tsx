import { query, createAsync } from "@solidjs/router";
import { ErrorBoundary, Suspense } from "solid-js";

const getPanel = query(async () => {
  "use server";
  return db.metricas.resumen();     // puede lanzar; el fallo viaja como error
}, "panel");

function Panel() {
  const datos = createAsync(() => getPanel());
  return (
    <ErrorBoundary fallback={(e) => <p>Falló la carga: {e.message}</p>}>
      <Suspense fallback={<p>Cargando…</p>}>
        <pre>{JSON.stringify(datos(), null, 2)}</pre>
      </Suspense>
    </ErrorBoundary>
  );
}
