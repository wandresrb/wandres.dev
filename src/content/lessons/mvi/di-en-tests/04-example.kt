@Module
@TestInstallIn(
    components = [SingletonComponent::class],
    replaces = [RepositorioModule::class],
)
abstract class RepositorioTestModule {
    @Binds
    abstract fun vincular(impl: RepositorioPedidosFalso): RepositorioPedidos
}

@HiltAndroidTest
class ConfirmarPedidoTest {

    @get:Rule(order = 0)
    val hiltRule = HiltAndroidRule(this)

    // Sustitucion puntual para un solo caso, sin crear modulo aparte
    @BindValue
    @JvmField
    val reloj: Reloj = RelojFijo(Instant.parse("2026-01-15T10:00:00Z"))

    @Test
    fun confirmarNavegaAlResumen() {
        hiltRule.inject()
        // ...
    }
}
