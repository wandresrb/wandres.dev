// El dato que viaja del hijo al padre
private data class DatosFlujo(val ocupaFila: Boolean)

private class OcupaFila : ParentDataModifier {
    override fun Density.modifyParentData(parentData: Any?) = DatosFlujo(true)
}

// El ambito restringe el modificador a los hijos directos del contenedor
@LayoutScopeMarker
interface FlujoScope { fun Modifier.ocupaFilaEntera(): Modifier }

// Y en la politica de medida:
// val salto = (medible.parentData as? DatosFlujo)?.ocupaFila == true
