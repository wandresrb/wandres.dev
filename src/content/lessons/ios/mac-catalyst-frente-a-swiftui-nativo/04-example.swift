var body: some Scene {
    WindowGroup { Principal() }                    // varias instancias, una por documento

    Window("Actividad", id: "actividad") {         // singleton: una sola, reutilizable
        PanelActividad()
    }
    .defaultSize(width: 420, height: 320)

    Settings { Preferencias() }                    // el lugar canonico de los ajustes
}
