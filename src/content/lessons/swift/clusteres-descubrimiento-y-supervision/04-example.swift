for await evento in sistema.cluster.events {
    switch evento {
    case .membershipChange(let cambio) where cambio.status == .up:
        await repartidor.incorporar(nodo: cambio.member)
    case .membershipChange(let cambio) where cambio.status == .down:
        await repartidor.retirar(nodo: cambio.member)
    default:
        break
    }
}
