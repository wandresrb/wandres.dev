// Reponer no es restaurar: el estado hay que traerlo de algun sitio
func terminated(actor id: ActorSystem.ActorID) async {
    activos = activos.filter { $0.id != id }
    guard let ultima = try? await instantaneas.ultima(de: id) else {
        await alertar(.estadoPerdido(id))
        return
    }
    let sustituto = Operario(actorSystem: actorSystem, restaurando: ultima)
    await actorSystem.receptionist.checkIn(sustituto, with: .operarios)
    watchTermination(of: sustituto)
    activos.insert(sustituto)
}
