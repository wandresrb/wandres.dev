struct Ficha: View {
    @Environment(\.colorScheme) private var esquema
    @Environment(\.locale) private var idioma

    var body: some View {
        Text(esquema == .dark ? "modo oscuro" : "modo claro")
    }
}
