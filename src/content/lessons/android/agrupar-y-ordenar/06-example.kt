Column(
    modifier = Modifier.semantics(mergeDescendants = true) {},
) {
    Text(evento.titulo)
    Text(evento.fechaLegible)
    Text(evento.lugar)
}
