// Un buzon acotado no es una optimizacion: es la declaracion
// de cuanta desincronia estas dispuesto a tolerar antes de avisar.
type Politica = 'rechazar' | 'descartar-viejo' | 'frenar-emisor'

function buzonAcotado(capacidad: number, politica: Politica) {
  const cola: Mensaje[] = []
  return {
    depositar(mensaje: Mensaje): 'aceptado' | 'rechazado' {
      if (cola.length < capacidad) {
        cola.push(mensaje)
        return 'aceptado'
      }
      if (politica === 'descartar-viejo') {
        cola.shift()
        cola.push(mensaje)
        return 'aceptado'
      }
      return 'rechazado' // frenar-emisor se traduce en reintento del origen
    },
    profundidad: () => cola.length, // la senal que hay que exportar
  }
}
