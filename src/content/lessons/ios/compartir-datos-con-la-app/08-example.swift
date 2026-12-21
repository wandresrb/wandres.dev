// En la vista del widget
VStack { ... }
    .widgetURL(URL(string: "finanzas://cuenta/\(entry.cuentaID)"))

// En la app
.onOpenURL { url in ruta.abrir(url) }
