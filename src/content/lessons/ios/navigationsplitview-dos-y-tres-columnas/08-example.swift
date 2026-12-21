@State private var columnas: NavigationSplitViewVisibility = .automatic

NavigationSplitView(columnVisibility: $columnas) {
    Lateral().navigationSplitViewColumnWidth(min: 200, ideal: 250, max: 320)
} detail: {
    Detalle()
}
.navigationSplitViewStyle(.balanced)
