struct Fila: View {
    let item: Item
    var body: some View {
        let _ = Self._printChanges()
        Contenido(item: item)
    }
}
