List(notas, selection: $seleccionadas) { nota in     // seleccion multiple, no una
    FilaNota(nota)
        .contextMenu {                               // clic derecho pertinente
            Button("Duplicar", action: { duplicar(nota) })
            Button("Eliminar", role: .destructive, action: { borrar(nota) })
        }
}
.onDeleteCommand { borrarSeleccionadas() }           // la tecla de borrado funciona
