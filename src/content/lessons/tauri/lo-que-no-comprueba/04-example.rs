let meta = std::fs::metadata(&ruta)?;
if meta.len() > MAXIMO { return Err(ProyectoError::DemasiadoGrande.into()); }
