// Degradar por disponibilidad, no bifurcar la arquitectura entera.
struct PanelDeResumen: View {
    var body: some View {
        if #available(iOS 26, *) {
            ResumenConNovedades()
        } else {
            ResumenClasico()      // camino estable, sin funciones nuevas
        }
    }
}
