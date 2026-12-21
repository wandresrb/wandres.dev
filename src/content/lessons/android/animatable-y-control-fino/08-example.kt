val transicion = updateTransition(targetState = seleccionado, label = "seleccion")

val borde by transicion.animateDp(label = "borde") { sel -> if (sel) 3.dp else 1.dp }
val color by transicion.animateColor(
    transitionSpec = { tween(200) },
    label = "color",
) { sel -> if (sel) Color(0xFF89B4FA) else Color(0xFF45475A) }
val rotacion by transicion.animateFloat(label = "rotacion") { sel -> if (sel) 45f else 0f }
