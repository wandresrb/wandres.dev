struct AppView: View {
  let store: StoreOf<AppFeature>

  var body: some View {
    TabView {
      ContadorView(store: store.scope(state: \.contador, action: \.contador))
      PerfilView(store: store.scope(state: \.perfil, action: \.perfil))
    }
  }
}
