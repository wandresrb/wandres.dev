// ni explicito ni publico: implicito acotado a un paquete conocido
val acotado = Intent(Intent.ACTION_VIEW).apply {
    data = documento
    setPackage("com.ejemplo.visor")
}
