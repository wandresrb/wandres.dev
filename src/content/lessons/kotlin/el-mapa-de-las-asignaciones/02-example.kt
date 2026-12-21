fun registrar(accion: () -> Unit) = accion()   // sin inline

fun demostracion(nombre: String) {
    var contador = 0
    registrar { contador += nombre.length }
    // dos objetos: la instancia de la lambda y el Ref.IntRef que guarda contador
}
