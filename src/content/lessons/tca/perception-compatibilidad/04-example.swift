struct ListaView: View {
  let store: StoreOf<Lista>

  var body: some View {
    WithPerceptionTracking {
      List {
        ForEach(store.scope(state: \.filas, action: \.filas)) { filaStore in
          WithPerceptionTracking {          // imprescindible: closure diferida
            FilaView(store: filaStore)
          }
        }
      }
      .sheet(item: $store.scope(state: \.destino, action: \.destino)) { destinoStore in
        WithPerceptionTracking {            // imprescindible: closure diferida
          DetalleView(store: destinoStore)
        }
      }
    }
  }
}
