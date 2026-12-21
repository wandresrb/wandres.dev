import { createResource, Suspense } from "solid-js";

function Panel(props: { id: string }) {
  const [perfil] = createResource(() => props.id, cargarPerfil);
  const [stats] = createResource(() => props.id, cargarStats);
  return (
    <Suspense fallback={<EsqueletoPanel />}>
      <Cabecera datos={perfil()} />
      <Metricas datos={stats()} />
    </Suspense>
  );
}
