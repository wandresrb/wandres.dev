struct EditorNota: View {
    let nota: Nota
    @State private var borrador: String

    init(nota: Nota) {
        self.nota = nota
        _borrador = State(initialValue: nota.texto)   // se ejecuta una vez por identidad
    }

    var body: some View {
        TextEditor(text: $borrador)
    }
}

// El init solo se reejecuta si la identidad cambia: se la damos explicita
EditorNota(nota: notaActual)
    .id(notaActual.id)
