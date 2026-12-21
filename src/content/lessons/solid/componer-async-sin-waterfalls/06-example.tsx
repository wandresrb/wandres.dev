// paralelo dentro de una derivacion: ambos arrancan juntos
const panel = createAsync(async () => {
  const id = props.id;                              // dependencia rastreada antes del await
  const [u, n] = await Promise.all([
    getUsuario(id),
    getNotificaciones(id),
  ]);
  return { usuario: u, notis: n };
});
