do {
    let recibo = try cobrar(120)
    registrar(recibo)
} catch ErrorDePago.saldoInsuficiente(let faltan) {
    avisar("Faltan \(faltan)")
} catch {
    // `error` existe siempre, con tipo `any Error`
    registrarFallo(error)
}
