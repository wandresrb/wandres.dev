// Un separador que llega exactamente hasta el hermano mas alto
Row(modifier = Modifier.height(IntrinsicSize.Min)) {
    Text(izquierda, Modifier.weight(1f))
    VerticalDivider(Modifier.fillMaxHeight())
    Text(derecha, Modifier.weight(1f))
}

// Dos botones con la anchura del que tenga la etiqueta mas larga
Column(modifier = Modifier.width(IntrinsicSize.Max)) {
    Button(onClick = aceptar, modifier = Modifier.fillMaxWidth()) { Text(si) }
    Button(onClick = cancelar, modifier = Modifier.fillMaxWidth()) { Text(quizasNo) }
}
