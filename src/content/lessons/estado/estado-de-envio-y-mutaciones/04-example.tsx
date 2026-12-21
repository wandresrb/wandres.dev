const mutacion = useMutation({
  mutationFn: (datos) => api.registrar(datos),
  onError: (error) => mapearErroresDelServidor(error, setError),
  onSuccess: () => { form.reset(); queryClient.invalidateQueries({ queryKey: ["perfil"] }); },
});
// isPending gobierna el boton; el resto lo dicta la maquina de la mutacion
<button disabled={mutacion.isPending}>Guardar</button>
