TextField("Nombre", text: Binding(
  get: { store.nombre },
  set: { store.send(.nombreCambiado($0)) }
))
