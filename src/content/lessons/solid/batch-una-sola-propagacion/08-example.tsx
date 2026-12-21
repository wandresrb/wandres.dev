const resumen = batch(() => {
  setUsuario(u);
  setPermisos(p);
  return `${u.nombre}: ${p.length} permisos`; // este valor sale del batch
});
