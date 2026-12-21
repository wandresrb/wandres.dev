await store.send(.filtroCambio(.pendientes)) {
  $0.filtro = .pendientes                      // enum simple
  $0.seleccion = nil                           // opcional que se limpia
  $0.tareas[id: idDeLaPrimera]?.destacada = true   // dentro de una colección identificada
  $0.detalle?.borrador.titulo = "Nuevo"        // estado hijo opcional
  $0.orden.append(.porFecha)                   // colección que crece
}
