// Capa de datos: conoce el transporte y lo esconde
struct NotaDTO: Decodable {
    let id: String
    let title: String
    let body: String?
}

final class NotasRepositoryHTTP: NotasRepository {
    private let cliente: HTTPCliente
    private let local: NotasLocalStore

    func todas() async throws -> [Nota] {
        do {
            let dtos: [NotaDTO] = try await cliente.get("/notes")
            let notas = dtos.compactMap(Nota.init(dto:))   // traduccion
            try await local.reemplazar(con: notas)          // politica de cache
            return notas
        } catch is URLError {
            return try await local.todas()                  // degradacion
        } catch let error as HTTPError where error.codigo == 404 {
            throw NotasError.noEncontrada                   // error de dominio
        }
    }
}
