struct EditorLegado: UIViewControllerRepresentable {
  let store: StoreOf<Editor>

  func makeUIViewController(context: Context) -> EditorViewController {
    EditorViewController(store: store)
  }

  func updateUIViewController(_ vc: EditorViewController, context: Context) {
    // Intencionadamente vacio.
  }
}
