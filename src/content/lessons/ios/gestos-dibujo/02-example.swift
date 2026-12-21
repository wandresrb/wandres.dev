Text("Tócame")
    .onTapGesture { print("tap") }
    .onLongPressGesture { print("mantenido") }

// tap doble o con posición
Circle()
    .onTapGesture(count: 2) { print("doble tap") }
