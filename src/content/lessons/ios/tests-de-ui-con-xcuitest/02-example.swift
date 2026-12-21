// En la vista: el nombre estable va aparte del texto visible.
Button("Guardar cambios") { modelo.guardar() }
    .accessibilityIdentifier("perfil.boton.guardar")

List(modelo.tareas) { tarea in
    TareaFila(tarea: tarea)
        .accessibilityIdentifier("tareas.fila.\(tarea.id)")
}
