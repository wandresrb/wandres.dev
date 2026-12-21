// El contrato implícito de la firma
// estadoSiguiente, efecto = reduce(estadoAnterior, accion)
case .guardarPulsado:
  state.items.append(Item(id: UUID(), creado: Date()))
  return .none
