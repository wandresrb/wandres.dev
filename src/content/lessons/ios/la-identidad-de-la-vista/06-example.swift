// FRAGIL: el indice cambia al insertar, todas las filas cambian de identidad
ForEach(Array(tareas.enumerated()), id: \.offset) { _, tarea in
    FilaTarea(tarea: tarea)
}

// CORRECTO: la identidad viaja con el dato, no con su posicion
ForEach(tareas) { tarea in          // Tarea conforma Identifiable
    FilaTarea(tarea: tarea)
}
