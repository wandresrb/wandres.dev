// Antes de discutir el remedio conviene medir la anchura de la cola,
// porque la magnitud que gobierna el fallo no es la media sino la dispersion.
const muestras: number[] = []

async function buscarMedido(consulta: string) {
  const t0 = performance.now()
  const r = await buscar(consulta)
  muestras.push(performance.now() - t0)
  return r
}

// Sesion real de una tarde: p50 = 118 ms, p90 = 640 ms, p99 = 2100 ms.
// Regla practica: dos peticiones separadas por menos que p99 menos p50
// pueden llegar invertidas, y ese margen aqui es de casi dos segundos.
