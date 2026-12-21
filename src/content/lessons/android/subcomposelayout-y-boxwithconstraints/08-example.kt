// Peldano bajo: la decision de producto se toma una vez, cerca de la raiz,
// y baja como un parametro ordinario que cualquiera puede leer.
@Composable
fun Pantalla(clase: WindowWidthSizeClass, datos: Datos) {
    when (clase) {
        WindowWidthSizeClass.COMPACT -> ColumnaUnica(datos)
        else -> DosPaneles(datos)
    }
}
