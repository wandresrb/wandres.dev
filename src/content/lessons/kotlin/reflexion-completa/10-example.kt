class Cuenta(val alias: String) {
    private var saldo: Long = 0
}

val c = Cuenta("ana")

val propAlias = Cuenta::class.memberProperties.first { it.name == "alias" }
println(propAlias.get(c))

val propSaldo = Cuenta::class.memberProperties
    .filterIsInstance<KMutableProperty1<Cuenta, Long>>()
    .first { it.name == "saldo" }

propSaldo.isAccessible = true    // salta la visibilidad
propSaldo.set(c, 1_000)
