// al arrancar: ¿estamos corriendo desde donde deberíamos?
fn corriendo_desde_imagen(app: &AppHandle) -> bool {
    app.path().resource_dir()
        .map(|p| p.starts_with("/Volumes/"))
        .unwrap_or(false)
}
