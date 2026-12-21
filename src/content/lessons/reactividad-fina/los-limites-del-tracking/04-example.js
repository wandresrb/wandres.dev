efecto(() => {
  const id = usuarioId();
  const t = tema();                    // leidas las dos, sincronamente
  (async () => {
    const datos = await pedirUsuario(id);
    document.title = `${datos.nombre} - ${t}`;
  })();
});
