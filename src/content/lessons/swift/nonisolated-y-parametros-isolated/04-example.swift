func transferir(_ cantidad: Decimal,
                desde origen: isolated Cuenta,
                hacia destino: Cuenta) async throws {
    // origen es accesible de forma sincrona: estamos en su turno
    guard origen.saldo >= cantidad else { throw ErrorBanco.fondosInsuficientes }
    origen.saldo -= cantidad
    // destino no lo es: sigue siendo otro dominio
    await destino.ingresar(cantidad)
}
