LazyColumn {
    items(tareas, key = { tarea -> tarea.id }) { tarea ->
        FilaTarea(tarea, modifier = Modifier.animateItem())
    }
}
