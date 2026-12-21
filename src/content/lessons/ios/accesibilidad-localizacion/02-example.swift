Image(systemName: "trash")
    .accessibilityLabel("Eliminar")            // qué es
    .accessibilityHint("Borra la tarea seleccionada")   // qué hace

// agrupar elementos como uno solo para VoiceOver
VStack {
    Text("Total"); Text("42 €")
}
.accessibilityElement(children: .combine)      // se lee "Total, 42 euros"
