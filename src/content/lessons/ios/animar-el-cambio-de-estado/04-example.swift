// La animación la decide quien provoca el cambio
withAnimation(.snappy) { seleccion = .siguiente }

// La animación la decide el componente, sea quien sea el que cambie el dato
Circle()
    .fill(activo ? .green : .secondary)
    .scaleEffect(activo ? 1.2 : 1)
    .animation(.smooth(duration: 0.25), value: activo)
