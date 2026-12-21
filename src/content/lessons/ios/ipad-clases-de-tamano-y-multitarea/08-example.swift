Button("Nueva nota", action: crear)
    .keyboardShortcut("n", modifiers: .command)   // el teclado es camino principal

TarjetaNota(nota)
    .hoverEffect(.highlight)                      // el puntero necesita respuesta
    .draggable(nota)                              // arrastrar entre apps abiertas
