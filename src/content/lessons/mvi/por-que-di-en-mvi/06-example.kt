class RepositorioPerfilFalso(
    private val respuesta: Perfil,
) : RepositorioPerfil {
    override suspend fun obtener(): Perfil = respuesta
}

@Test
fun `cargar deja el perfil en el estado y apaga el indicador`() = runTest {
    val contenedor = PerfilContainer(RepositorioPerfilFalso(Perfil("Ada")))

    contenedor.test(this) {
        expectInitialState()
        containerHost.cargar()
        expectState { copy(cargando = true) }
        expectState { copy(cargando = false, perfil = Perfil("Ada")) }
    }
}
