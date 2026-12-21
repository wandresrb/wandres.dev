struct PanelView: View {
  let store: StoreOf<Panel>
  var body: some View {
    ContadorView(
      store: store.scope(state: \.contador, action: \.contador)
    )
  }
}
