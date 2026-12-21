// Sintoma inconfundible de frontera mal trazada
var body: some View {
    #if os(watchOS)
    ListaCompacta()
    #elseif os(macOS)
    TablaConMenus()
    #else
    ListaEstandar()
    #endif
}
