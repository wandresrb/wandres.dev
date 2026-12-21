final class Descargador {
    var alTerminar: ((Data) -> Void)?
}

final class Pantalla {
    let descargador = Descargador()

    func preparar() {
        // Ciclo: Pantalla retiene a Descargador y la clausura retiene a Pantalla
        descargador.alTerminar = { datos in self.mostrar(datos) }
    }

    func prepararBien() {
        descargador.alTerminar = { [weak self] datos in self?.mostrar(datos) }
    }

    func mostrar(_ datos: Data) {}
}
