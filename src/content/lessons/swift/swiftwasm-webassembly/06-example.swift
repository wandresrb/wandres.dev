protocol Transporte: Sendable {
    func pedir(_ ruta: String) async throws -> Data
}

#if arch(wasm32)
struct TransporteFetch: Transporte { /* llama a fetch por el puente */ }
#endif
