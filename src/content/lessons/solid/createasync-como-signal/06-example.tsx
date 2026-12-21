// MAL: props.id se lee despues del await y NO queda rastreado
const datos = createAsync(async () => {
  await precalentar();
  return getUsuario(props.id); // esta lectura no crea dependencia
});

// BIEN: captura la dependencia de forma sincrona, antes del primer await
const datos = createAsync(async () => {
  const id = props.id;   // rastreado
  await precalentar();
  return getUsuario(id);
});
