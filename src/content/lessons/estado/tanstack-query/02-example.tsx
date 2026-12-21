import { useQuery } from "@tanstack/react-query";

function Perfil({ id }: { id: string }) {
  const { data, status, fetchStatus } = useQuery({
    queryKey: ["usuario", id],
    queryFn: () => fetch(`/api/usuario/${id}`).then((r) => r.json()),
    staleTime: 60_000,
  });

  if (status === "pending") return <Spinner />;
  if (status === "error") return <ErrorBox />;
  return <h1>{data.nombre}</h1>;
}
