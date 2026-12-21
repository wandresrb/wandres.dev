actor Cuenta {
    private var saldo = 100
    func consultar() -> Int { saldo }
    func retirar(_ n: Int) { saldo -= n }
}

// Ni un solo data race, y aun asi incorrecto
if await cuenta.consultar() >= 100 {
    await cuenta.retirar(100)   // otro puede haber retirado entre ambas lineas
}
