const [id, setId] = createSignal(1);

const [usuario] = createResource(id, async (idActual) => {
  const res = await fetch(`/api/usuario/${idActual}`);
  return res.json();
});

setId(2); // la fuente cambio: el fetcher corre de nuevo, ahora con 2
