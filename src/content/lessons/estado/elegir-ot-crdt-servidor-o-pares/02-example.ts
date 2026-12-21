// El punto donde los dos ejes se tocan de verdad: rechazar una escritura.
// Con servidor autoritativo esto existe; entre pares, no hay donde ponerlo.
function alRecibirCambio(usuario: Usuario, cambio: Cambio) {
  if (!puedeEditar(usuario, cambio.seccion)) return rechazar(cambio)
  if (!esquema.safeParse(cambio.valor).success) return rechazar(cambio)
  aplicarYDifundir(cambio)          // solo ahora entra en el documento
}
