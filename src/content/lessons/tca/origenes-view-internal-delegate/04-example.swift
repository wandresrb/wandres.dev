Reduce { state, action in
  switch action {
  case .view(.alAparecer):
    return .run { send in
      await send(._internal(.borradorRecuperado(borradores.leer())))
    }
  case let .view(.textoEditado(nuevo)):
    state.texto = nuevo
    return .none
  case .view(.guardarPulsado):
    state.guardando = true
    return .run { [texto = state.texto] send in
      await send(._internal(.guardadoTerminado(api.guardar(texto))))
    }
  // ...
  }
}
