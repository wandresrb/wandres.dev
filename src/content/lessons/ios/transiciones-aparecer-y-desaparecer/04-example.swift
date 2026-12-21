Text(mensaje)
    .id(mensaje)                          // fuerza identidad nueva por mensaje
    .transition(.push(from: .bottom))     // cada cambio se lee como sustitución
