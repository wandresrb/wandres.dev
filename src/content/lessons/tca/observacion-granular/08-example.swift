// Sustituye la vista entera: identidad nueva en la misma posicion.
state.detalle = Detalle.State(articulo: articulo, modo: .lectura)

// Actualiza en sitio: misma identidad, invalidacion solo de lo mutado.
state.detalle?.articulo = articulo
state.detalle?.modo = .lectura
