// El sobrante del eje principal se distribuye; el secundario se alinea.
Row(
    horizontalArrangement = Arrangement.spacedBy(12.dp),
    verticalAlignment = Alignment.CenterVertically,
) {
    Icono()
    Text(titulo, modifier = Modifier.weight(1f))
    Boton()
}

// Un hijo puede desviarse de la alineacion comun del contenedor.
Column(horizontalAlignment = Alignment.Start) {
    Text(cabecera)
    Text(pie, modifier = Modifier.align(Alignment.End))
}
