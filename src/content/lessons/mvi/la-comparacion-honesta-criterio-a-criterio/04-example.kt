// La misma transicion, en las dos formulaciones extremas.
// MVVM disperso: la comprobacion exige observar y coordinar.
@Test fun mvvm_dispersa() {
    vm.onBuscar()
    // hay que esperar corrutinas y leer tres flujos por separado
}

// MVI: la comprobacion es una funcion pura sobre valores.
@Test fun mvi_pura() {
    val siguiente = reduce(BusquedaState(), BusquedaIntent.Buscar)
    assertEquals(Contenido.Cargando, siguiente.contenido)
}
