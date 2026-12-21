final class Coordinator: NSObject, UITextViewDelegate {
    var alCambiarTexto: (String) -> Void = { _ in }
    var alTerminarEdicion: () -> Void = { }
    var actualizacionProgramatica = false

    func textViewDidChange(_ vista: UITextView) {
        guard !actualizacionProgramatica else { return }
        alCambiarTexto(vista.text)
    }
}
