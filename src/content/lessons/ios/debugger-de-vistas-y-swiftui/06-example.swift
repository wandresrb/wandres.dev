// La lista entera se reevalua cuando cambia cualquier campo del modelo
struct Mal: View {
    @Bindable var modelo: Modelo
    var body: some View {
        VStack {
            Cabecera(titulo: modelo.titulo)
            Lista(items: modelo.items)
        }
    }
}

// Cada hijo depende solo de lo suyo
struct Bien: View {
    let titulo: String
    let items: [Item]
    var body: some View {
        VStack {
            Cabecera(titulo: titulo)
            Lista(items: items)
        }
    }
}
