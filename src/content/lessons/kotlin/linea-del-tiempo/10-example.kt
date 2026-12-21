@Deprecated(
    message = "Usa formatearImporte, que respeta la configuración regional",
    replaceWith = ReplaceWith("formatearImporte(valor)"),
    level = DeprecationLevel.WARNING   // después WARNING pasa a ERROR, y luego HIDDEN
)
fun formatear(valor: Long): String = formatearImporte(valor)
