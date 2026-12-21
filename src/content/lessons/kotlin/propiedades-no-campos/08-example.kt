class Rectangulo(val ancho: Double, val alto: Double) {
    val area: Double get() = ancho * alto            // sin campo
    val esCuadrado: Boolean get() = ancho == alto    // sin campo
}
