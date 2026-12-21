useMutation({
  mutationFn: enviarTarea,
  onMutate: async (nueva) => {
    await qc.cancelQueries({ queryKey: ["tareas"] });
    const previo = qc.getQueryData(["tareas"]);          // guarda el valor anterior
    qc.setQueryData(["tareas"], (t) => [...t, nueva]);   // apuesta optimista
    return { previo };
  },
  onError: (_e, _nueva, ctx) => {
    qc.setQueryData(["tareas"], ctx.previo);             // revierte si el servidor falla
  },
  onSettled: () => qc.invalidateQueries({ queryKey: ["tareas"] }),
});
