efecto(async () => {
  const id = usuarioId();              // rastreado
  const datos = await pedirUsuario(id);
  document.title = `${datos.nombre} - ${tema()}`;   // tema NO se rastrea
});
