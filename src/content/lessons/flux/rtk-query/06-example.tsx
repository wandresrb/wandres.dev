function ListaPosts() {
  const { data, isLoading, isFetching, error } = useListarPostsQuery();
  const [crear, { isLoading: creando }] = useCrearPostMutation();

  if (isLoading) return <p>cargando por primera vez</p>;
  if (error) return <p>algo fallo</p>;

  return (
    <div>
      {isFetching && <span>actualizando en segundo plano</span>}
      <ul>{data?.map((p) => <li key={p.id}>{p.titulo}</li>)}</ul>
      <button disabled={creando} onClick={() => crear({ titulo: "nuevo" })}>
        crear
      </button>
    </div>
  );
}
