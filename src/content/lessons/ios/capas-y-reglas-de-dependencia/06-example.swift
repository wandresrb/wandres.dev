// Inversion: el modulo estable declara lo que necesita
// Modulo Autenticacion
public protocol PresentadorDeLogin: Sendable {
    @MainActor func presentarLogin() async -> Credenciales?
}

public actor Sesion {
    private let presentador: any PresentadorDeLogin
    public init(presentador: any PresentadorDeLogin) { self.presentador = presentador }
}

// Modulo FeatureLogin: conforma el protocolo, la flecha apunta hacia abajo
// El target de la app une las dos piezas y nadie importa hacia arriba.
