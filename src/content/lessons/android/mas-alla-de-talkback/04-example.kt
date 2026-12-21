val escala = LocalDensity.current.fontScale
if (escala > 1.5f) {
    Column { Etiqueta(); Valor() }        // apilado cuando el texto es enorme
} else {
    Row { Etiqueta(); Spacer(Modifier.weight(1f)); Valor() }
}
