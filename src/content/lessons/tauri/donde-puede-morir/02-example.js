// MAL: los seis casos acaban en el mismo sitio, con el mismo mensaje.
try {
  const p = await invoke('cargar_proyecto', { proyectoId: id });
  pintar(p);
} catch (e) {
  mostrarError('Algo ha salido mal');
}
