@Query(filter: #Predicate<Tarea> { tarea in
    !tarea.completada
}) private var pendientes: [Tarea]
