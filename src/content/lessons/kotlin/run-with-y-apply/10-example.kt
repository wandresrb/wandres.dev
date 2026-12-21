val configuracion = run {
    val base = leerFichero("base.conf")
    val local = leerFichero("local.conf")
    fusionar(base, local)
}
