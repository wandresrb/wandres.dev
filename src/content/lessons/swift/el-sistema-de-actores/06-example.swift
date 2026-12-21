distributed actor Sesion {
    typealias ActorSystem = ClusterSystem
    private var pasos = 0

    init(actorSystem: ActorSystem) {
        self.actorSystem = actorSystem   // aqui ocurre assignID
    }                                    // al terminar el init: actorReady
}
