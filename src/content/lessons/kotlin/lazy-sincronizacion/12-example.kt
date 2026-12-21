class Informe(var titulo: String) {
    // trampa: el encabezado queda fijado con el titulo que hubiera
    // en el momento de la primera lectura, no en el de la construccion
    val encabezado: String by lazy { titulo.uppercase() }
}
