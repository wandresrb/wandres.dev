function nunca(x: never): never {
  throw new Error('estado no manejado: ' + String(x))
}

function etiqueta(estado: Estado): string {
  switch (estado) {
    case 'inactivo': return 'Listo'
    case 'cargando': return 'Cargando'
    case 'exito':    return 'Hecho'
    case 'error':    return 'Fallo'
    default:         return nunca(estado)  // error de compilacion si falta un caso
  }
}
