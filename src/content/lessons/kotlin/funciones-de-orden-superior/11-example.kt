sealed interface Resultado {
    data class Exito(val datos: Datos) : Resultado
    data class Fallo(val causa: Throwable) : Resultado
    data object Vacio : Resultado
}

when (val r = cargar(id)) {
    is Resultado.Exito -> mostrar(r.datos)
    is Resultado.Fallo -> avisar(r.causa)
    Resultado.Vacio -> mostrarVacio()
}
