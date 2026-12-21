// Antes: el contenedor entero se reevalua cada vez que cambia el contador.
struct PanelView: View {
  let store: StoreOf<Panel>
  var body: some View {
    VStack {
      Text("Pendientes: \(store.bandeja.sinLeer)")   // lectura del hijo
      GraficoCaro(datos: store.serie)
    }
  }
}

// Despues: solo la etiqueta minuscula depende del contador.
struct PanelView: View {
  let store: StoreOf<Panel>
  var body: some View {
    VStack {
      ContadorEtiqueta(store: store.scope(state: \.bandeja, action: \.bandeja))
      GraficoCaro(datos: store.serie)
    }
  }
}
