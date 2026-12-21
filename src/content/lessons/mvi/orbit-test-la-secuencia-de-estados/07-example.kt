// El camino infeliz es donde vive el indicador colgado
@Test
fun `un fallo apaga el indicador y publica el error`() = runTest {
    val vm = ListaViewModel(repo = RepoFalso(fallo = SinConexion))

    vm.test(this) {
        expectInitialState()
        containerHost.cargar()
        expectState { copy(cargando = true) }
        expectState { copy(cargando = false, error = Error.SinConexion) }
        expectNoItems()
    }
}
