struct PantallaCatalogo: View {
    @State private var filtro: Categoria? = nil    // leido y escrito por varios hijos

    var body: some View {
        VStack {
            BarraFiltros(seleccion: $filtro)       // escribe
            Resultados(filtro: filtro)             // lee
            BarraTotal(filtro: filtro)             // lee
        }
    }
}
