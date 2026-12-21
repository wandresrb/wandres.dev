function ListaUsuarios() {
  const { data, status, fetchStatus } = useQuery({
    queryKey: ["usuarios"],
    queryFn: traerUsuarios,
  });

  if (status === "pending") return <Spinner />;   // vacio inicial: no hay nada
  if (status === "error") return <ErrorBox />;

  return (
    <div>
      {fetchStatus === "fetching" && <Barra />}    {/* senal discreta de fondo */}
      <ul>{data.map((u) => <li key={u.id}>{u.nombre}</li>)}</ul>
    </div>
  );
}
