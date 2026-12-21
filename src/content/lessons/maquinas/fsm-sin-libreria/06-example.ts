function crearMaquina(inicial: Estado) {
  let estado = inicial
  const oyentes = new Set<(e: Estado) => void>()
  return {
    get: () => estado,
    enviar(evento: Evento) {
      estado = transicion(estado, evento)   // aplica delta
      oyentes.forEach((f) => f(estado))      // notifica a los suscriptores
    },
    suscribir(f: (e: Estado) => void) {
      oyentes.add(f)
      return () => oyentes.delete(f)          // devuelve el cancelador
    },
  }
}
