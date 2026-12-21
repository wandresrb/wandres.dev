const [datos] = createResource(() => id(), async (id) => {
  const ctrl = new AbortController();
  onCleanup(() => ctrl.abort());          // cancela la peticion vieja al cambiar id
  return pedir<Dato>(`/api/x/${id}`, ctrl.signal);
});
