// Mal: mil recorridos del arbol y mil rondas de invalidacion.
return .run { send in
  for elemento in try await cliente.descargarTodo() {
    await send(.elementoRecibido(elemento))
  }
}

// Bien: un recorrido, una mutacion, una ronda de invalidacion.
return .run { send in
  let todos = try await cliente.descargarTodo()
  await send(.elementosRecibidos(todos))
}
