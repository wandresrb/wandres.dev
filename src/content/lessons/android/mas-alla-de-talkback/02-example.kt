Row(
    modifier = Modifier
        .fillMaxWidth()
        .heightIn(min = 48.dp)          // minimo, no altura fija
        .padding(vertical = 8.dp),
    verticalAlignment = Alignment.CenterVertically,
) {
    Text(item.titulo, style = MaterialTheme.typography.bodyLarge)
}
