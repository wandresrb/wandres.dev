DynamicIsland {
    DynamicIslandExpandedRegion(.leading) { Icono(etapa: estado.etapa) }
    DynamicIslandExpandedRegion(.trailing) { Text(estado.llegadaPrevista, style: .timer) }
    DynamicIslandExpandedRegion(.center) { Text(contexto.attributes.comercio) }
    DynamicIslandExpandedRegion(.bottom) { BarraDeProgreso(etapa: estado.etapa) }
} compactLeading: {
    Icono(etapa: estado.etapa)
} compactTrailing: {
    Text(estado.llegadaPrevista, style: .timer).frame(maxWidth: 44)
} minimal: {
    Icono(etapa: estado.etapa)
}
.widgetURL(URL(string: "pedidos://detalle/\(contexto.attributes.numeroPedido)"))
