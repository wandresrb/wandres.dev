.submitLabel(campoActivo == .clave ? .done : .next)
.onSubmit {
    switch campoActivo {
    case .nombre: campoActivo = .correo
    case .correo: campoActivo = .clave
    case .clave:  campoActivo = nil; enviar()
    case .none:   break
    }
}
