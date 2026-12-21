// proyectos/logica.rs
pub async fn cargar(base: &Path, id: ProyectoId) -> Result<Proyecto, ProyectoError> {
    let ruta = base.join(id.como_fichero());
    let texto = std::fs::read_to_string(&ruta).map_err(|e| {
        // aquí todavía tenemos la ruta y el error original
        log::warn!("no se pudo leer {}: {e}", ruta.display());
        ProyectoError::Io(e)
    })?;
    Ok(serde_json::from_str(&texto)?)
}
