#Preview("Una fila, sin lista y sin padre") {
  FilaView(
    store: Store(initialState: Fila.State(id: UUID(), texto: "Aislada")) {
      Fila()
    }
  )
}
