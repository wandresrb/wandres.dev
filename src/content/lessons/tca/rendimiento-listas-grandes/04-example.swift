// Estropea la observación: el padre lee la colección entera
var body: some View {
  VStack {
    Text("\(store.filas.count) elementos")            // toca toda la colección
    Text("\(store.filas.filter(\.completada).count)")  // y encima la recorre
    List {
      ForEach(store.scope(state: \.filas, action: \.filas)) { s in
        FilaView(store: s)
      }
    }
  }
}
