val descripcion = with(usuario) {
    val edad = calcularEdad(fechaNacimiento)
    "$nombre, $edad anos, $ciudad"
}

val puerto = configuracion.run {
    validar()
    puertoBase + desplazamiento
}
