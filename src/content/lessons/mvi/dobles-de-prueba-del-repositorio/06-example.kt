@Test
fun `si el refresco falla se muestra el error y se conserva lo local`() = runTest {
    val repo = ArticuloRepoFalso(inicial = articuloLocal).apply {
        resultadoRefresco = Result.failure(SinConexion)
    }
    val vm = DetalleViewModel(repo)

    vm.test(this) {
        expectInitialState()
        runOnCreate()
        expectState { copy(articulo = articuloLocal) }
        containerHost.refrescar()
        expectState { copy(refrescando = true) }
        expectState { copy(refrescando = false, aviso = Aviso.SinConexion) }
        expectNoItems()
    }
}
