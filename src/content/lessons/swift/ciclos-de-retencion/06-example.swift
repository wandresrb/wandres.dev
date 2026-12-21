final class Formulario {
    var alPulsar: (() -> Void)?
    var texto = ""

    func configurar() {
        alPulsar = {                 // el closure retiene self
            self.texto = "enviado"   // ...y self retiene al closure
        }
    }

    func correcto() {
        alPulsar = { [weak self] in
            guard let self else { return }
            self.texto = "enviado"
        }
    }
}
