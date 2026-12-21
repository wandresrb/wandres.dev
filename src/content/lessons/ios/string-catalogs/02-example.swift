Text("Añadir tarea")                    // se extrae: literal de LocalizedStringKey
Text("Hola, \(nombre)")                 // se extrae con marcador de posición
Text(verbatim: "SKU-99213")             // no se extrae, y es lo correcto

let titulo = String(
    localized: "Guardar cambios",
    table: "Ajustes",
    comment: "Botón principal de la hoja de ajustes de la cuenta"
)

Text(tarea.titulo)   // NO se localiza: resuelve al init de String, no al de clave
