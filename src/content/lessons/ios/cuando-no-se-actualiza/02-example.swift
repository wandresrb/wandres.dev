struct PanelMal: View {
    let total: Int                       // valor copiado en la construccion

    init(sesion: Sesion) {
        self.total = sesion.notificaciones   // lectura FUERA del body: no registra
    }

    var body: some View { Text("\(total)") }
}

struct PanelBien: View {
    let sesion: Sesion                   // guardamos la referencia, no el valor

    var body: some View {
        Text("\(sesion.notificaciones)")  // lectura DENTRO del body: registra
    }
}
