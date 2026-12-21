// El padre lee ids: un array de primitivos, estable ante ediciones.
function Lista() {
  const ids = useSelector((s: RootState) => s.tareas.ids, shallowEqual)
  return <ul>{ids.map((id) => <Fila key={id} id={id} />)}</ul>
}

// Cada fila lee su propia entidad: solo renderiza la que cambio.
function Fila({ id }: { id: string }) {
  const tarea = useSelector((s: RootState) => s.tareas.entidades[id])
  return <li>{tarea.titulo}</li>
}
