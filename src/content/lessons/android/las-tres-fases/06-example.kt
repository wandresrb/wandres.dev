// Tres fases en cada fotograma: el valor se lee al componer
Etiqueta(modifier = Modifier.offset(x = desplazamiento.dp))

// Dos fases: la lectura se pospone al layout
Etiqueta(modifier = Modifier.offset { IntOffset(desplazamiento.roundToPx(), 0) })

// Una fase: la lectura ocurre al dibujar
Etiqueta(modifier = Modifier.graphicsLayer { translationX = desplazamiento })
