// Comparar dependencias entre ejecuciones: la version cruda del why did you render.
function useQueCambio(nombre: string, deps: Record<string, unknown>) {
  const previo = useRef(deps)
  useEffect(() => {
    const distintas = Object.keys(deps).filter((k) => !Object.is(previo.current[k], deps[k]))
    if (distintas.length) console.log(nombre, 'cambiaron por identidad:', distintas)
    previo.current = deps
  })
}
