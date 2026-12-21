// Lo que el sistema resuelve solo
Button("Guardar") { save() }          // etiqueta Guardar, rasgo boton
Toggle("Silencio", isOn: $mute)       // etiqueta Silencio, valor activado

// Lo que el sistema no puede adivinar
Image(systemName: "trash")            // se anuncia como imagen sin nombre util
    .onTapGesture { delete() }        // y ni siquiera como boton
