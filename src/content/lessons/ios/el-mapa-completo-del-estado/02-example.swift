@Environment(\.colorScheme) private var esquema     // por clave: lo define el sistema
@Environment(\.dismiss) private var cerrar          // por clave: una accion, no un dato
@Environment(Sesion.self) private var sesion        // por tipo: objeto que tu inyectaste
