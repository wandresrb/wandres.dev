// El envoltorio: donde se paga el conocimiento de UIKit
struct EditorRico: UIViewRepresentable {
    @Binding var texto: NSAttributedString

    func makeUIView(context: Context) -> UITextView {
        let vista = UITextView()
        vista.delegate = context.coordinator
        return vista
    }

    func updateUIView(_ vista: UITextView, context: Context) {
        guard vista.attributedText != texto else { return }
        vista.attributedText = texto
    }

    func makeCoordinator() -> Coordinador { Coordinador(self) }
}
