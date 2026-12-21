@Composable
fun EspacioDeTrabajo(hayEspacio: Boolean, modelo: Modelo) {
    if (!hayEspacio) {
        PanelUnico(modelo)
        return
    }
    SpatialRow {
        SpatialPanel(SubspaceModifier.width(640.dp).height(720.dp)) {
            ListaDeConversaciones(modelo)
        }
        SpatialPanel(SubspaceModifier.width(900.dp).height(720.dp)) {
            DetalleDeConversacion(modelo)
            Orbiter(position = OrbiterEdge.Bottom) { BarraDeAcciones(modelo) }
        }
    }
}
