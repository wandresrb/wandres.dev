// Forma minima: la bandera vive en el cierre y la limpieza la apaga.
useEffect(() => {
  let vigente = true
  buscar(consulta).then(r => { if (vigente) setResultados(r) })
  return () => { vigente = false }
}, [consulta])

// Forma general: token monotono. Sobrevive a remontajes y es observable.
const token = useRef(0)
async function lanzar(consulta: string) {
  const mio = ++token.current
  const r = await buscar(consulta)
  if (mio !== token.current) return   // llego tarde: no tiene derecho a escribir
  setResultados(r)
}
