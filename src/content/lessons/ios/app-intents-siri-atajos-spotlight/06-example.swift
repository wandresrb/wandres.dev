struct Atajos: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: ArchivarNota(),
            phrases: ["Archiva una nota en \(.applicationName)",
                      "Guarda esto en \(.applicationName)"],
            shortTitle: "Archivar nota",
            systemImageName: "archivebox"
        )
    }
}
