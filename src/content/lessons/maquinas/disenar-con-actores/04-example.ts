// La identidad como funcion pura del dominio: sin directorio, sin sorpresas.
type ClaveActor = `${string}:${string}`

const claveDe = (tipo: string, id: string): ClaveActor => `${tipo}:${id}`

// Obtener o crear se vuelve trivial porque la direccion es calculable.
function dirigir(mensaje: { tipo: string; entidad: string }): ClaveActor {
  return claveDe(mensaje.tipo, mensaje.entidad)
}
