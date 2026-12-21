// Epoca por unidad de coherencia, no por componente.
const epoca = useRef(0)

function cambiarIntencion(nueva: Filtro) {
  const mia = ++epoca.current
  cargar(nueva).then(r => {
    if (mia !== epoca.current) return     // intencion superada
    aplicar(r)
  })
}

// Cola por clave: preserva el orden solo donde el orden importa.
const colas = new Map<string, Promise<unknown>>()

function enCola<T>(clave: string, tarea: () => Promise<T>): Promise<T> {
  const previa = colas.get(clave) ?? Promise.resolve()
  const siguiente = previa.catch(() => {}).then(tarea)
  colas.set(clave, siguiente)
  return siguiente
}
