// Un dueno para todas las bajas: cancelar por pertenencia, no por disciplina.
function crearAmbito() {
  const bajas: Array<() => void> = []
  return {
    posee<T>(alta: () => () => void): void { bajas.push(alta()) },
    destruir() { for (const baja of bajas.splice(0)) baja() },
  }
}

const ambito = crearAmbito()
ambito.posee(() => store.subscribe(alCambiar))
ambito.posee(() => { const id = setInterval(refrescar, 1000); return () => clearInterval(id) })
// Una sola llamada cancela todo lo adquirido, sin que nadie tenga que recordarlo.
