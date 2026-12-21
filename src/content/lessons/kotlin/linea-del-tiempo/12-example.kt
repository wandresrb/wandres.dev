when (respuesta) {
    is Exito if respuesta.datos.isEmpty() -> mostrarVacio()
    is Exito -> mostrar(respuesta.datos)
    is Fallo -> reintentar()
}
