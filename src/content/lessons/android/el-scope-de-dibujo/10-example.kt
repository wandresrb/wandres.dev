// El valor se lee en composicion: cada frame de la animacion recompone.
val color by animateColorAsState(if (activo) Verde else Gris, label = "fondo")
Box(Modifier.background(color))

// El valor se lee en la fase de dibujo: la animacion solo repinta.
val color = animateColorAsState(if (activo) Verde else Gris, label = "fondo")
Box(Modifier.drawBehind { drawRect(color.value) })
