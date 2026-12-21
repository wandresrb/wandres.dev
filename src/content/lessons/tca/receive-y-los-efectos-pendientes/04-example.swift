// Afirmar tambien el payload
await store.receive(\.datosRecibidos, [.demo]) { $0.items = [.demo] }

// Cuando el valor no es Equatable o solo importa una propiedad
await store.receive { accion in
  if case let .datosRecibidos(items) = accion { return items.count == 1 }
  return false
}
