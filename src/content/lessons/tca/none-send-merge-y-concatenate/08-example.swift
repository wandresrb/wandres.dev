private func cargar(_ state: inout State) -> Effect<Action> {
  state.cargando = true
  return .run { send in await send(.respuesta(...)) }
}

case .alAparecer: return cargar(&state)
case .refrescar:  return cargar(&state)
