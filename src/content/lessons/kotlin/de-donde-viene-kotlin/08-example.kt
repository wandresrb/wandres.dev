// visto desde Java, este parámetro se puede violar; Kotlin comprueba al entrar
fun registrar(nombre: String) {
    // el compilador genera aquí una comprobación de no nulidad
    println(nombre.uppercase())
}
