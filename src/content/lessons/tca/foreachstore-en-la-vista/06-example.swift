struct FilaView: View {
  @Bindable var store: StoreOf<Fila>

  var body: some View {
    TextField("Título", text: $store.texto.sending(\.textoCambio))
  }
}
