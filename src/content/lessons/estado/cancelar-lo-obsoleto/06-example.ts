// Varias causas de aborto, una sola senal.
const porIntencion = new AbortController()
const senal = AbortSignal.any([
  porIntencion.signal,        // el usuario cambio de idea
  AbortSignal.timeout(8000),  // plazo maximo aceptable
  senalDeNavegacion,          // se abandono la pantalla
])

// Un flujo abierto tambien se cierra desde la misma senal.
senal.addEventListener("abort", () => flujo.close(), { once: true })

const r = await fetch(url, { signal: senal })
