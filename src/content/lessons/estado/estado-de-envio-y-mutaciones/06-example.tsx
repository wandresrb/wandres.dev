const mutacion = useMutation({
  mutationFn: (datos) => api.actualizarPerfil(datos),
  onMutate: async (datos) => {
    await queryClient.cancelQueries({ queryKey: ["perfil"] });
    const previo = queryClient.getQueryData(["perfil"]);
    queryClient.setQueryData(["perfil"], datos); // la cache se adelanta
    return { previo };                            // punto de retorno
  },
  onError: (_err, _datos, ctx) => {
    queryClient.setQueryData(["perfil"], ctx?.previo); // revierte en bloque
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: ["perfil"] }),
});
