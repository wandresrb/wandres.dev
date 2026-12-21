Button(action: cerrar) {
    Image(systemName: "xmark")
        .frame(width: 44, height: 44)     // area tactil, no tamano visual
        .contentShape(Rectangle())        // toda el area responde, no solo el glifo
}
