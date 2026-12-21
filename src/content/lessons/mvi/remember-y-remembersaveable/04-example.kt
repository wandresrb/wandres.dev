var expandido by rememberSaveable { mutableStateOf(false) }   // aguanta rotacion y muerte de proceso

// Para tipos propios hace falta ensenarle a guardar y restaurar
val estadoFiltro by rememberSaveable(stateSaver = FiltroSaver) {
    mutableStateOf(Filtro(texto = "", soloFavoritos = false))
}
