// Encabezados fijados sin List, con la pila perezosa
ScrollView {
    LazyVStack(spacing: 0, pinnedViews: [.sectionHeaders]) {
        ForEach(secciones) { seccion in
            Section {
                ForEach(seccion.elementos) { FilaElemento(elemento: $0) }
            } header: {
                CabeceraSeccion(titulo: seccion.titulo)
            }
        }
    }
}
.scrollPosition(id: $elementoVisible)
