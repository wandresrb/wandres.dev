// Con else, las dos ramas se unen en un tipo condicional
VStack {
    if destacada {
        Image(systemName: "star")
    } else {
        Text("Normal")
    }
}

// Tipo resultante del contenido
_ConditionalContent<Image, Text>
