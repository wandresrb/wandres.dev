// Guardar la posicion DESPUES del efecto, y hacer el efecto repetible
async function consumir(evento: Evento, pos: number) {
  await vista.aplicarIdempotente(evento, pos) // ignora pos ya vistas
  await checkpoint.guardar(pos)               // si falla aqui, se repite el paso
}
