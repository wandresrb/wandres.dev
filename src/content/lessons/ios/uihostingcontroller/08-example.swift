struct SelectorDeDocumento: UIViewControllerRepresentable {
    var alElegir: (URL) -> Void

    func makeUIViewController(context: Context) -> UIDocumentPickerViewController {
        let controlador = UIDocumentPickerViewController(forOpeningContentTypes: [.pdf])
        controlador.delegate = context.coordinator
        return controlador
    }

    func updateUIViewController(_ c: UIDocumentPickerViewController, context: Context) {
        context.coordinator.alElegir = alElegir
    }
}
