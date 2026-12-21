enum ErrorCampo: String {
    case correoVacio = "Escribe tu correo."
    case correoMalFormado = "Falta la arroba o el dominio."
    case claveCorta = "La contraseña necesita 8 caracteres o más."
}

struct Formulario {
    var correo = ""
    var clave = ""

    var errorCorreo: ErrorCampo? {
        if correo.isEmpty { return .correoVacio }
        return correo.contains("@") ? nil : .correoMalFormado
    }
    var errorClave: ErrorCampo? {
        clave.count >= 8 ? nil : .claveCorta
    }
    var esValido: Bool { errorCorreo == nil && errorClave == nil }
}
