protocol Transporte: Sendable {
    func datos(para peticion: URLRequest) async throws -> (Data, HTTPURLResponse)
}

struct TransporteHTTP: Transporte {
    let sesion: URLSession

    func datos(para peticion: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let (datos, respuesta) = try await sesion.data(for: peticion)
        guard let http = respuesta as? HTTPURLResponse else { throw ErrorRed.respuestaNoHTTP }
        return (datos, http)
    }
}

actor ClienteAPI {
    private let base: URL
    private let transporte: Transporte
    private let decodificador: JSONDecoder

    init(base: URL, transporte: Transporte, decodificador: JSONDecoder = JSONDecoder()) {
        self.base = base
        self.transporte = transporte
        self.decodificador = decodificador
    }

    func enviar<R>(_ endpoint: Endpoint<R>) async throws -> R {
        let peticion = try endpoint.peticion(base: base)
        let (datos, http) = try await transporte.datos(para: peticion)
        guard (200..<300).contains(http.statusCode) else {
            throw ErrorRed.servidor(codigo: http.statusCode, cuerpo: datos)
        }
        do { return try decodificador.decode(R.self, from: datos) }
        catch { throw ErrorRed.decodificacion(error) }
    }
}
