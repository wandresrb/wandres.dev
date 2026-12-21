func updateUIView(_ vista: UITextView, context: Context) {
    vista.isEditable = context.environment.isEnabled
    let duracion = context.transaction.animation == nil ? 0 : 0.25
    UIView.animate(withDuration: duracion) {
        vista.alpha = destacado ? 1 : 0.4
    }
}
