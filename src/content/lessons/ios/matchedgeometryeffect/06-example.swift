NavigationLink {
    Detalle(foto: foto)
        .navigationTransition(.zoom(sourceID: foto.id, in: ns))
} label: {
    Miniatura(foto: foto)
        .matchedTransitionSource(id: foto.id, in: ns)
}
