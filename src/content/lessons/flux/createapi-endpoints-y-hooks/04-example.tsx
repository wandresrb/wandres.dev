function DetallePost({ id }: { id: string }) {
  const { data, isLoading, isFetching, isError, refetch } =
    useObtenerPostQuery(id, { skip: id === "" });

  if (isLoading) return <p>cargando</p>;
  if (isError) return <button onClick={refetch}>reintentar</button>;

  return (
    <article aria-busy={isFetching}>
      <h2>{data?.titulo}</h2>
    </article>
  );
}
