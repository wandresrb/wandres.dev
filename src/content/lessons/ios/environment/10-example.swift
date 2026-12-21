@Environment(\.colorScheme) private var esquema     // .light o .dark
@Environment(\.dismiss) private var dismiss          // cerrar una hoja
@Environment(\.locale) private var locale            // idioma/región

// ejemplo: un botón que cierra la pantalla actual
Button("Cerrar") { dismiss() }
