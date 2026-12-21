// El relleno queda FUERA del fondo: aparece un margen sin pintar
Text("Hola", Modifier.padding(16.dp).background(Color.Yellow))

// El relleno queda DENTRO del fondo: el amarillo cubre tambien el relleno
Text("Hola", Modifier.background(Color.Yellow).padding(16.dp))
