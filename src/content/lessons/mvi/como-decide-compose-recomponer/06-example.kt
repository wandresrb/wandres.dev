// Reiniciable y saltable: devuelve Unit y todos sus parametros son estables.
@Composable
fun Etiqueta(texto: String, activa: Boolean) { /* ... */ }

// Reiniciable pero no saltable: el parametro impide generar la comparacion.
@Composable
fun Panel(datos: MutableList<String>) { /* ... */ }

// No reiniciable: devuelve un valor, su trabajo cuenta en el scope del llamante.
@Composable
fun colorDeFondo(activa: Boolean): Color = if (activa) Color.Blue else Color.Gray
