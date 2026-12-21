enum ErrorDeCatalogo: Error {
    case noDisponible(referencia: String)          // dominio
    case fallaTecnica(causa: any Error)            // técnica, con la causa intacta
}

struct RepositorioDeCatalogo {
    func articulo(_ ref: String) async throws(ErrorDeCatalogo) -> Articulo {
        do {
            let dto = try await transporte.pedir(ref)
            guard dto.disponible else { throw .noDisponible(referencia: ref) }
            return Articulo(dto)
        } catch let e as ErrorDeCatalogo {
            throw e                                 // ya es del dominio: pasa
        } catch {
            throw .fallaTecnica(causa: error)       // todo lo demás se envuelve
        }
    }
}
