@State private var nombre = ""
@State private var volumen = 0.5

TextField("Tu nombre", text: $nombre)
Slider(value: $volumen)
Toggle("Notificaciones", isOn: $activo)
