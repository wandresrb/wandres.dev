struct EditorDeTexto: UIViewRepresentable {
    @Binding var texto: String
    var fuente: UIFont

    func makeUIView(context: Context) -> UITextView {
        let vista = UITextView()
        vista.delegate = context.coordinator
        vista.backgroundColor = .clear
        vista.textContainerInset = .init(top: 8, left: 8, bottom: 8, right: 8)
        return vista
    }

    func updateUIView(_ vista: UITextView, context: Context) {
        if vista.text != texto { vista.text = texto }
        if vista.font != fuente { vista.font = fuente }
    }

    static func dismantleUIView(_ vista: UITextView, coordinator: Coordinator) {
        vista.delegate = nil
    }
}
