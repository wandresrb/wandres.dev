async function cargar() {
  const datos = await fetch("/api").then((r) => r.json());
  // fuera de todo ciclo reactivo: sin batch, cada setter propaga por separado
  batch(() => {
    setUsuario(datos.usuario);
    setPermisos(datos.permisos);
    setCargando(false);
  });
}
