// Estilo previo, aún vigente en bases de código con WithViewStore
ForEachStore(store.scope(state: \.filas, action: \.filas)) { filaStore in
  FilaView(store: filaStore)
}
