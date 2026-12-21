private val _pantalla = MutableStateFlow<Pantalla>(Pantalla.Cargando)
val pantalla: StateFlow<Pantalla> = _pantalla.asStateFlow()

fun cargar(datos: List<Fila>) {
    _pantalla.value = Pantalla.Contenido(datos)   // no suspende jamás
}
