@Test
fun `una busqueda sin resultados avisa una sola vez`() = runTest {
    val vm = BusquedaViewModel(repoFalso).test(this, BusquedaState())

    vm.testIntent { buscar("xyz") }

    vm.assert(BusquedaState()) {
        states(
            { copy(cargando = true, termino = "xyz") },
            { copy(cargando = false, items = emptyList()) },
        )
        postedSideEffects(BusquedaEffect.SinResultados)
    }
}
