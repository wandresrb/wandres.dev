Circle()
    .fill(activo ? .green : .gray)
    .scaleEffect(activo ? 1.2 : 1.0)
    .animation(.easeInOut, value: activo)   // anima cuando 'activo' cambie
