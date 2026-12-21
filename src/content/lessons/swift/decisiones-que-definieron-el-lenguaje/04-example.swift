// Antes: el mismo nombre para dos cosas radicalmente distintas
func hacer() -> Coleccionable        // existencial con coste dinamico

// Despues: la distincion es visible en el punto de uso
func hacer() -> some Coleccionable   // un tipo concreto oculto
func hacer() -> any Coleccionable    // una caja con despacho dinamico
