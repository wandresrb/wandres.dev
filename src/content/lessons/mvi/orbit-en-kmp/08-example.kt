// commonTest
@Test
fun cargarConErrorEmiteAviso() = runTest {
    val contenedor = PerfilContainer(backgroundScope, RepoQueFalla())
    contenedor.test(this) {
        expectInitialState()
        containerHost.cargar()
        expectState { copy(cargando = true) }
        expectState { copy(cargando = false, error = "fallo") }
        expectSideEffect(PerfilEfecto.Avisar("No se pudo cargar"))
    }
}
