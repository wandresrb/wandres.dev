struct FilaView: View {
  let store: StoreOf<Fila>

  // Caro por si mismo: se construye un formateador y se recorre una
  // coleccion en cada evaluacion, ocurra una vez o cien.
  var body: some View {
    let f = DateFormatter()
    f.dateStyle = .long
    return HStack {
      Text(store.titulo)
      Text(f.string(from: store.fecha))
      Text("\(store.historial.filter(\.esRelevante).count)")
    }
  }
}
