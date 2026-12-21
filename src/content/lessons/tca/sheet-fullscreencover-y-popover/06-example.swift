.sheet(item: $store.scope(state: \.destino?.editar, action: \.destino.editar)) { editorStore in
  EditorView(store: editorStore)
}
.popover(item: $store.scope(state: \.destino?.ajustes, action: \.destino.ajustes)) { ajustesStore in
  AjustesView(store: ajustesStore)
}
