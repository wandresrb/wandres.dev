const controlador = useRef<AbortController | null>(null)

async function lanzar(consulta: string) {
  controlador.current?.abort()                 // retira lo anterior
  const c = new AbortController()
  controlador.current = c
  try {
    const r = await buscar(consulta, c.signal)
    if (c.signal.aborted) return                // cinturon y tirantes
    setResultados(r)
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return
    setError(e)                                 // esto si es un fallo de verdad
  }
}
