@Query(sort: \Tarea.creada, order: .reverse) private var tareas: [Tarea]

// varios criterios
@Query(sort: [SortDescriptor(\Tarea.completada),
              SortDescriptor(\Tarea.titulo)]) private var todas: [Tarea]
