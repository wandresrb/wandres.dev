// Sin estructura: la funcion retorna, el trabajo sigue vivo en otra parte
fun procesar(datos: List<Dato>) {
    GlobalScope.launch { subir(datos) }
    // aqui ya se devolvio el control; nadie sabe si subir termino
}
