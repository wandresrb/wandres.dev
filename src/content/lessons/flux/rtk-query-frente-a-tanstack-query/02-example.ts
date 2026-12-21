// RTK Query: catalogo cerrado. La entrada existe porque el endpoint existe.
const { data } = useObtenerPostQuery(id);

// TanStack Query: espacio abierto. La entrada existe porque la clave se uso.
const { data } = useQuery({
  queryKey: ["posts", "detalle", id],
  queryFn: () => obtenerPost(id),
  staleTime: 30_000,
});
