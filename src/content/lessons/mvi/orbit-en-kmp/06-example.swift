@MainActor
final class PerfilModelo: ObservableObject {
    @Published private(set) var estado: PerfilEstado
    private let contenedor: PerfilContainer
    private let ambito = IosScope()

    init(repo: PerfilRepositorio) {
        contenedor = PerfilContainer(scope: ambito.scope, repo: repo)
        estado = contenedor.estadoInicial
        observar()
    }

    deinit { ambito.cancelar() }
}
