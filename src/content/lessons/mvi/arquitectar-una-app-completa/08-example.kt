@Test
fun `cargar perfil emite cargando y luego el perfil`() = runTest {
    val vm = PerfilViewModel(handle, repoFalso).test(this)
    vm.invokeIntent { cargarPerfil("42") }
    vm.assert(PerfilState()) {
        states(
            { copy(cargando = true) },
            { copy(cargando = false, perfil = perfilDePrueba) },
        )
    }
}
