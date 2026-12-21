useMutation({
  mutationFn: (texto: string) => api.crearTarea(texto),

  async onMutate(texto) {
    await qc.cancelQueries({ queryKey: ["tareas"] });      // cancelar
    const anterior = qc.getQueryData(["tareas"]);           // snapshot
    qc.setQueryData(["tareas"], (v) => [...v, { id: "temporal", texto }]);
    return { anterior };                                    // contexto -> onError
  },

  onError(_err, _texto, ctx) {
    qc.setQueryData(["tareas"], ctx.anterior);              // rollback
  },

  onSettled() {
    qc.invalidateQueries({ queryKey: ["tareas"] });         // reconciliar
  },
});
