// Publicar un valor de Compose hacia un objeto que no es de Compose, tras cada composicion exitosa
SideEffect { analitica.pantallaActual = ruta }

// Convertir una fuente ajena a Compose en un estado observable, con limpieza incluida
val ubicacion by produceState<Ubicacion?>(initialValue = null, proveedor) {
    val oyente = proveedor.escuchar { value = it }
    awaitDispose { proveedor.dejarDeEscuchar(oyente) }
}

// Convertir un estado de Compose en un Flow para aplicarle operadores
LaunchedEffect(listState) {
    snapshotFlow { listState.firstVisibleItemIndex }
        .distinctUntilChanged()
        .collect { indice -> viewModel.recordarPosicion(indice) }
}
