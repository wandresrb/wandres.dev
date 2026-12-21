// En la vista del widget
Button(intent: MarcarTarea(tareaID: entry.tarea.id)) {
    Image(systemName: entry.tarea.hecha ? "checkmark.circle.fill" : "circle")
}
.buttonStyle(.plain)

Toggle(isOn: entry.activo, intent: AlternarModo(sala: entry.sala)) {
    Text(entry.sala.nombre)
}
.toggleStyle(.button)
