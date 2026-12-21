// Contador crudo: sobrevive a StrictMode si lo interpretas con cuidado.
function useContarRenders(nombre: string) {
  const n = useRef(0)
  n.current += 1
  console.log(`${nombre} render numero ${n.current}`)
}

// Medicion estructurada: el componente Profiler entrega tiempos por commit.
function alRenderizar(id, fase, duracionReal, duracionBase) {
  registrar({ id, fase, duracionReal, duracionBase })
}
