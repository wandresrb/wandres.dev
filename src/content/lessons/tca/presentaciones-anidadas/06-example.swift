Form { /* ... */ }
  .sheet(item: $store.scope(state: \.destino?.editar, action: \.destino.editar)) { editorStore in
    NavigationStack { EditorView(store: editorStore) }
  }
  .alert($store.scope(state: \.destino?.confirmarBorrado, action: \.destino.confirmarBorrado))
