// Toggle sobre un opcional: presente o ausente
Toggle("Con recordatorio", isOn: Binding(
  get: { store.recordatorio != nil },
  set: { store.send(.recordatorioActivado($0)) }
))
