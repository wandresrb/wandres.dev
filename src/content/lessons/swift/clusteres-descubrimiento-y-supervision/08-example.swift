distributed actor Coordinador: LifecycleWatch {
    typealias ActorSystem = ClusterSystem
    private var activos: Set<Operario> = []

    distributed func incorporar(_ op: Operario) {
        watchTermination(of: op)
        activos.insert(op)
    }

    func terminated(actor id: ActorSystem.ActorID) async {
        activos = activos.filter { $0.id != id }
        await reponerCapacidad()
    }
}
