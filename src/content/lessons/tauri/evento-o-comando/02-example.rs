// mal: cinco sitios emiten proyecto-cambiado
// bien: solo el módulo de proyectos lo emite, y lo hace en una función
pub fn notificar_cambio(app: &AppHandle, p: &Proyecto) -> tauri::Result<()> {
    app.emit(eventos::PROYECTO_CAMBIADO, &ProyectoResumen::de(p))
}
