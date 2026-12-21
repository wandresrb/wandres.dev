import { createResource, createSignal, startTransition, Suspense } from "solid-js";

function Catalogo() {
  const [filtro, setFiltro] = createSignal("todos");
  const [productos] = createResource(filtro, buscarProductos);

  const cambiar = (f: string) => startTransition(() => setFiltro(f));

  return (
    <>
      <Filtros onPick={cambiar} />
      <Suspense fallback={<Skeleton />}>
        <Rejilla items={productos()} />
      </Suspense>
    </>
  );
}
