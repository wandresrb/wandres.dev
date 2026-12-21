// Un rol propio, con su pareja legible, armonizado hacia el esquema vigente.
@Immutable
data class ColoresEstado(val exito: Color, val onExito: Color)

val LocalColoresEstado = staticCompositionLocalOf { ColoresEstado(VerdeMarca, Color.White) }
