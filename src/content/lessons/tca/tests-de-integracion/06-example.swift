await store.send(\.path[id: 0].ajustes.cerrarSesionPulsado)
await store.receive(\.path[id: 0].ajustes.delegate.sesionCerrada) {
  $0.path.removeAll()
  $0.sesion = nil
}
