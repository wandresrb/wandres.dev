val testModule = module {
    single<RepositorioPedidos> { RepositorioPedidosFalso() }
    single<Reloj> { RelojFijo(Instant.parse("2026-01-15T10:00:00Z")) }
}

class ConfirmarPedidoTest : KoinTest {

    @get:Rule
    val koinRule = KoinTestRule.create {
        modules(datosModule, presentacionModule, testModule)
    }

    @After
    fun limpiar() = stopKoin()
}
