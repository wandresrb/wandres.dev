Text("Título").font(.title).bold()

Image(systemName: "star.fill")     // iconos SF Symbols, gratis y enormes
    .foregroundStyle(.yellow)

Button("Guardar") {
    print("guardado")              // trailing closure: la acción
}
