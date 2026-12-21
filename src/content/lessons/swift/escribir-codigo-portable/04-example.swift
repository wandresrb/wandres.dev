// Nucleo portable: ni una sola directiva, ni un solo import del sistema.
public protocol AlmacenDeSecretos: Sendable {
    func guardar(_ dato: Data, para clave: String) throws
    func leer(_ clave: String) throws -> Data?
}

public struct Sesion: Sendable {
    let almacen: any AlmacenDeSecretos      // la plataforma entra por aqui y solo por aqui
}
