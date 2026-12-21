efecto(async () => {
  const id = usuarioId();          // SI se rastrea, es sincrono
  const datos = await pedir(id);
  const t = tema();                // NO se rastrea, el marco ya no existe
  pintar(datos, t);
});
