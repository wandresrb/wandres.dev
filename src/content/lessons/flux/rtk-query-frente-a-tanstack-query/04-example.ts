// TanStack Query: invalidacion imperativa por prefijo de clave.
const cliente = useQueryClient();

const editar = useMutation({
  mutationFn: guardarPost,
  onSuccess: (_datos, post) => {
    cliente.invalidateQueries({ queryKey: ["posts", "detalle", post.id] });
    cliente.invalidateQueries({ queryKey: ["posts", "lista"] });
  },
});
