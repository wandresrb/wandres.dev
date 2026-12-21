Modifier.semantics {
    customActions = listOf(
        CustomAccessibilityAction("Archivar") { archivar(id); true },
        CustomAccessibilityAction("Marcar como no leido") { marcar(id); true },
    )
}
