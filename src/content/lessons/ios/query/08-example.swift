struct Buscador: View {
    @Query private var resultados: [Tarea]

    init(texto: String) {
        _resultados = Query(filter: #Predicate<Tarea> { tarea in
            texto.isEmpty || tarea.titulo.contains(texto)
        }, sort: \.titulo)
    }

    var body: some View {
        List(resultados) { Text($0.titulo) }
    }
}
