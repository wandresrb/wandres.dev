struct EditarNotaPuente: View {
  @State var store: StoreOf<EditarNota>
  let alGuardar: (Nota) -> Void

  init(texto: String, alGuardar: @escaping (Nota) -> Void) {
    self.store = Store(initialState: EditarNota.State(texto: texto)) { EditarNota() }
    self.alGuardar = alGuardar
  }

  var body: some View {
    EditarNotaView(store: store)
      .onChange(of: store.guardado) { _, nueva in
        if let nueva { alGuardar(nueva) }
      }
  }
}

// Desde el mundo viejo, sin enterarse de nada
let vc = UIHostingController(
  rootView: EditarNotaPuente(texto: nota.texto) { [weak self] guardada in
    self?.viewModel.actualizar(guardada)
  }
)
