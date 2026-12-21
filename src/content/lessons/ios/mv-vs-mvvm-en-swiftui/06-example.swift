// Estado de pantalla que no pertenece al dominio
@Observable
final class AltaViewModel {
    var email = ""
    var repetir = ""
    var aceptaTerminos = false
    private(set) var enviando = false

    var emailValido: Bool { email.contains("@") && email.contains(".") }
    var coinciden: Bool { !repetir.isEmpty && email == repetir }
    var puedeEnviar: Bool { emailValido && coinciden && aceptaTerminos && !enviando }
}
