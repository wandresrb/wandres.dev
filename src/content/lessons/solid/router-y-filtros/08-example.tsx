function CatalogoAtenuado() {
  const [filtro, setFiltro] = createSignal("todos");
  const [pending, start] = useTransition();
  const [productos] = createResource(filtro, buscarProductos);

  return (
    <>
      <Filtros onPick={(f) => start(() => setFiltro(f))} />
      <Suspense fallback={<Skeleton />}>
        <Rejilla items={productos()} classList={{ atenuado: pending() }} />
      </Suspense>
    </>
  );
}
