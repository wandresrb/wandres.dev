// Con utilidades especificas la afirmacion es la secuencia esperada
@Test
fun aplicarCupon() = runTest {
    CarritoViewModel(repoFalso).test(this) {
        expectInitialState()
        containerHost.aplicarCupon("VERANO")
        expectState { copy(validando = true) }
        expectState { copy(validando = false, descuento = 10) }
        expectSideEffect(CarritoEfecto.AvisarCuponAplicado)
    }
}
