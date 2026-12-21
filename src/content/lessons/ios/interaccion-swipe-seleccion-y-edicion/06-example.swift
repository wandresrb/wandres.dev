.onMove { origen, destino in
    var ordenadas = tareas.sorted { $0.posicion < $1.posicion }
    ordenadas.move(fromOffsets: origen, toOffset: destino)
    for (indice, tarea) in ordenadas.enumerated() {
        tarea.posicion = indice          // el orden nuevo se escribe en el modelo
    }
    try? contexto.save()
}
