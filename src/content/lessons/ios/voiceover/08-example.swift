@AccessibilityFocusState private var foco: Campo?

TextField("Correo", text: $correo)
    .accessibilityFocused($foco, equals: .correo)

// Tras validar
if !correoValido { foco = .correo }

// Cambio sin robar el foco
AccessibilityNotification.Announcement("Tres resultados encontrados").post()
