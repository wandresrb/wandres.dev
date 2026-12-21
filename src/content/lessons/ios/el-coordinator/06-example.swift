func updateUIView(_ vista: UITextView, context: Context) {
    context.coordinator.alCambiarTexto = { texto = $0 }
    guard vista.text != texto else { return }
    context.coordinator.actualizacionProgramatica = true
    let seleccion = vista.selectedRange
    vista.text = texto
    vista.selectedRange = seleccion
    context.coordinator.actualizacionProgramatica = false
}
