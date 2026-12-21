Button(action: abrir) {
    Etiqueta()
        .padding(20)                       // objetivo generoso, separado de sus vecinos
}
.buttonStyle(.plain)
.contentShape(.hoverEffect, .capsule)      // la region enfocable coincide con el dibujo
.hoverEffect(.highlight)
