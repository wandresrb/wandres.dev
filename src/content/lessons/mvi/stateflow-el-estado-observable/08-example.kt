@Test
fun `cargar deja la lista y apaga el indicador`() = runTest {
    val vm = TareasViewModel(RepoFalso(listOf(Tarea("uno"))))
    vm.cargar()
    val estado = vm.state.value            // sin observadores ni esperas
    assertEquals(false, estado.cargando)
    assertEquals(1, estado.tareas.size)
}
