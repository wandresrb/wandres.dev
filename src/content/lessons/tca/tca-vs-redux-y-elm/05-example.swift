// Rebanar un caso de un enum como si fuera una propiedad
Reduce { state, action in ... }
  .ifCaseLet(\.editando, action: \.editor) {
    Editor()
  }

// Y en la vista, el mismo valor sirve como binding de presentacion
.sheet(item: $store.scope(state: \.destino?.editor, action: \.destino.editor)) { hijo in
  EditorView(store: hijo)
}
