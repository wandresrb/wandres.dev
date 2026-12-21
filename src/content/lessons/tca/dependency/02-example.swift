// Cableado: intestable y no determinista
case .guardarPulsado:
  state.items.append(Item(id: UUID(), creado: Date()))
  return .none
