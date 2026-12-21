// Justificado: la sincronizacion la aporta el candado, no el compilador
nonisolated(unsafe) private var contadorGlobal = 0
private let candado = NSLock()

func incrementar() {
    candado.lock(); defer { candado.unlock() }
    contadorGlobal += 1
}
