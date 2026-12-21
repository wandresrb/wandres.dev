import { useQuery } from '@tanstack/react-query';

function Perfil({ id }: { id: string }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ['usuario', id],   // la clave de cache
    queryFn: () => fetch(`/api/usuario/${id}`).then((r) => r.json()),
    staleTime: 60_000,           // fresco 1 min; luego revalida en segundo plano
  });
  // isPending y isError vienen dados: no los gestionas tu
}
