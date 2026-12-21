// Actualiza: se conserva la identidad, la vista se refresca en su sitio.
state.detalle?.titulo = "Nuevo"

// Sustituye: identidad nueva, subarbol desmontado y montado de cero.
state.detalle = Detalle.State(titulo: "Nuevo")
