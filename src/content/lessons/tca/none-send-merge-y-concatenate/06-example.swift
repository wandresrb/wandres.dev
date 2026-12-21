// En el hijo: la unica forma legitima de hablar hacia arriba
case .guardarPulsado:
  state.guardado = true
  return .send(.delegado(.seGuardo(state.item)))

// En el padre: escucha ese caso y decide que significa para el
case let .editor(.presented(.delegado(.seGuardo(item)))):
  state.items[id: item.id] = item
  state.editor = nil
  return .none
