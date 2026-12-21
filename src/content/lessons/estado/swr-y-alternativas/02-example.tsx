import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function Perfil({ id }: { id: string }) {
  const { data, error, isLoading } = useSWR(`/api/usuario/${id}`, fetcher);

  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox />;
  return <h1>{data.nombre}</h1>;
}
