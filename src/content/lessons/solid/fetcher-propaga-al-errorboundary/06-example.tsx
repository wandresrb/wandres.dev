createEffect(() => {
  const u = usuario(); // leer en un efecto tambien relanza si esta en errored
  if (u) registrarVista(u.id);
});
