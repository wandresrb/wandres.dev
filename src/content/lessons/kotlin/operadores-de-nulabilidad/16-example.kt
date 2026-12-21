usuario?.direccion?.let { dir ->
    enviar(dir.ciudad)        // dir es Direccion, no Direccion?
}
