@main
struct MiApp: App {
    var body: some Scene {
        WindowGroup { Principal() }
            .commands {
                CommandGroup(replacing: .newItem) {
                    Button("Nueva nota", action: crearNota)
                        .keyboardShortcut("n", modifiers: .command)
                }
                CommandMenu("Nota") {
                    Button("Archivar", action: archivar)
                        .keyboardShortcut("e", modifiers: [.command, .shift])
                    Divider()
                    Button("Exportar…", action: exportar)
                }
            }
    }
}
