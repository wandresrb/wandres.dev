.fullScreenCover(item: $store.scope(state: \.bienvenida, action: \.bienvenida)) { bienvenidaStore in
  BienvenidaView(store: bienvenidaStore)
}
.popover(item: $store.scope(state: \.filtros, action: \.filtros)) { filtrosStore in
  FiltrosView(store: filtrosStore)
}
.navigationDestination(item: $store.scope(state: \.perfil, action: \.perfil)) { perfilStore in
  PerfilView(store: perfilStore)
}
