struct VistaPrincipal: View {
    @State private var modelo = Modelo.cargadaDeDisco()   // arranque instantaneo

    var body: some View {
        Resumen(modelo: modelo)
            .task { await modelo.sincronizarSiSePuede() } // oportunista, nunca bloqueante
            .onDisappear { modelo.guardar() }             // el proceso puede morir ya
    }
}
