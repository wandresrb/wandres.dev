addUIInterruptionMonitor(withDescription: "Permiso de notificaciones") { alerta in
    let permitir = alerta.buttons["Permitir"]
    guard permitir.exists else { return false }
    permitir.tap()
    return true
}
app.tap()   // el monitor solo se dispara al interactuar con la app
