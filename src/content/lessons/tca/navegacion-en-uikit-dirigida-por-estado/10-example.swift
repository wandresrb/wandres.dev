present(item: $store.scope(state: \.alerta, action: \.alerta)) { estado in
  UIAlertController(state: estado) { accion in
    store.send(.alerta(.presented(accion)))
  }
}
