VStack {
    Text("Arriba")
    Text("Abajo")
}

HStack {
    Image(systemName: "star")
    Text("Al lado")
}

ZStack {
    Color.blue                     // fondo
    Text("Encima").foregroundStyle(.white)
}
