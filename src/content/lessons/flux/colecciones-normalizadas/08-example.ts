// Una unica coleccion de entidades; las vistas son listas de ids.
interface EstadoTareas extends EntityState<Tarea, string> {
  paginas: Record<number, string[]>
  resultadosBusqueda: string[]
  seleccionada: string | null
}
