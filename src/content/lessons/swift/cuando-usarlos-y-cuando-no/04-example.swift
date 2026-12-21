distributed actor SalaDeJuego {
    typealias ActorSystem = ClusterSystem
    private var jugadores: [Jugador: Estado] = [:]

    distributed func entrar(_ j: Jugador) throws -> Instantanea {
        guard jugadores.count < 8 else { throw ErrorSala.llena }
        jugadores[j] = .esperando
        return instantanea()
    }
}
