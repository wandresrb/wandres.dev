extension DistributedReception.Key {
    static var operarios: DistributedReception.Key<Operario> { "operarios" }
}

// En el nodo que lo aloja
let operario = Operario(actorSystem: sistema)
await sistema.receptionist.checkIn(operario, with: .operarios)

// En cualquier otro nodo
for await op in await sistema.receptionist.listing(of: .operarios) {
    await balanceador.registrar(op)
}
