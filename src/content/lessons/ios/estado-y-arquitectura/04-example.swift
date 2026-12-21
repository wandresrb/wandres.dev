@main
struct MiApp: App {
    @State private var lista = ListaTareas()      // el dominio nace fuera de las pantallas

    var body: some Scene {
        WindowGroup {
            VistaTareas().environment(lista)      // y entra al arbol por el entorno
        }
    }
}
