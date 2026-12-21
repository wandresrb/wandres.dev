struct Correo: View {
    @State private var buzon: Buzon?
    @State private var mensaje: Mensaje.ID?
    @State private var rutaDetalle: [RutaMensaje] = []

    var body: some View {
        NavigationSplitView {
            List(buzones, selection: $buzon) { Text($0.nombre) }
        } content: {
            List(mensajes(de: buzon), selection: $mensaje) { Text($0.asunto) }
        } detail: {
            NavigationStack(path: $rutaDetalle) {
                VistaMensaje(id: mensaje)
                    .navigationDestination(for: RutaMensaje.self) { destino($0) }
            }
        }
    }
}
