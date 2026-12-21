const sesion = await api.abrirSesion(id);
try {
  await sesion.escribir(datos);
} finally {
  sesion[Comlink.releaseProxy]();     // cierra el canal
}
