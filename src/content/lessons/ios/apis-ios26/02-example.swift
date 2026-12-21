.toolbar {
    ToolbarItemGroup {
        Button("Compartir", systemImage: "square.and.arrow.up") { }
            .toolbarOverflowMenu()          // va al menú "…" si no cabe
    }
}
.toolbar {
    Button("Guardar", systemImage: "checkmark") { }
        .visibilityPriority(.high)          // se mantiene visible más tiempo
}
