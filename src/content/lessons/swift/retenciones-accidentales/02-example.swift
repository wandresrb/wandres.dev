final class Reproductor {
    private var alTerminar: (() -> Void)?          // el objeto guarda el closure

    func configurar() {
        alTerminar = { self.limpiar() }            // el closure guarda el objeto
    }                                              // ciclo cerrado
    func limpiar() { }
}
