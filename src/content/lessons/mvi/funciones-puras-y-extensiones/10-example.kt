// El borde: aqui viven la suspension, el reloj y el azar
fun cargar() = intent {
    reduce { state.reducir(TareasIntent.CargaIniciada) }
    val resultado = repo.obtener()                       // impuro y aislado
    reduce { state.reducir(TareasIntent.CargaTerminada(resultado)) }
}
