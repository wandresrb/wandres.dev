// Modulo DominioFalso
import Dominio

extension Usuario {
    public static let ejemplo = Usuario(id: .init(1), nombre: "Ada Lovelace")
}

public struct ClienteAPIFalso: ClienteAPI {
    public var resultado: Result<Perfil, Error>
    public var retardo: Duration

    public init(resultado: Result<Perfil, Error>, retardo: Duration = .milliseconds(300)) {
        self.resultado = resultado
        self.retardo = retardo
    }

    public func perfil(id: Usuario.ID) async throws -> Perfil {
        try await Task.sleep(for: retardo)
        return try resultado.get()
    }
}

extension ClienteAPIFalso {
    public static let conDatos = ClienteAPIFalso(resultado: .success(.ejemplo))
    public static let vacio = ClienteAPIFalso(resultado: .success(.sinContenido))
    public static let queFalla = ClienteAPIFalso(resultado: .failure(ErrorRed.sinConexion))
    public static let lento = ClienteAPIFalso(resultado: .success(.ejemplo), retardo: .seconds(5))
}
