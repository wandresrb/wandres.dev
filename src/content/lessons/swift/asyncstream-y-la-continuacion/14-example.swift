let (flujo, cont) = AsyncStream.makeStream(of: Posicion.self, bufferingPolicy: .bufferingNewest(32))

final class Rastreador {
    let continuacion: AsyncStream<Posicion>.Continuation
    init(_ c: AsyncStream<Posicion>.Continuation) { continuacion = c }
    func recibir(_ p: Posicion) { continuacion.yield(p) }
    deinit { continuacion.finish() }
}
