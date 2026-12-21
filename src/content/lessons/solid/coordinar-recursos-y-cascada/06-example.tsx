function Proyecto(props: { id: string }) {
  const [proyecto] = createResource(() => props.id, cargarProyecto);
  const [miembros] = createResource(() => props.id, cargarMiembros);      // paralelo
  const [comentarios] = createResource(
    () => proyecto()?.hiloId,                                             // dependencia real
    cargarComentarios,
  );
  return (
    <Suspense fallback={<EsqueletoProyecto />}>
      <Ficha proyecto={proyecto()} miembros={miembros()} />
      <Hilo comentarios={comentarios()} />
    </Suspense>
  );
}
