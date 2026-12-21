struct FilaView: View {
  let store: StoreOf<Fila>
  @State private var evaluaciones = 0

  var body: some View {
    let _ = Self._printChanges()
    let _ = evaluaciones += 1
    HStack {
      Text(store.titulo)
      Spacer()
      Text("\(evaluaciones)")
        .font(.caption2.monospacedDigit())
        .foregroundStyle(.secondary)
    }
  }
}
