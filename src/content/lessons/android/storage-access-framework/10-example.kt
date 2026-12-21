contentResolver.openOutputStream(uri, "wt")?.use { salida ->
    salida.write(contenido)                  // la t del modo es la que trunca
}
