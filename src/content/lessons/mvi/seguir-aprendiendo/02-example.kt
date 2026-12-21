// La forma correcta de responder a una duda sobre garantias:
// escribir el test que la falsaria, no buscar el articulo que la confirma.
@Test
fun `dos intents concurrentes no pisan sus reducciones`() = runTest {
    val vm = ContadorViewModel().test(this)
    repeat(100) { vm.invokeIntent { incrementar() } }
    vm.assert(ContadorState(valor = 100)) { }
}
