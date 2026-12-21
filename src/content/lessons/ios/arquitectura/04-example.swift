@Observable
class RegistroViewModel {
    var email = ""
    var password = ""
    var emailValido: Bool { email.contains("@") }
    var puedeEnviar: Bool { emailValido && password.count >= 8 }
    func enviar() async { /* lógica de registro */ }
}
