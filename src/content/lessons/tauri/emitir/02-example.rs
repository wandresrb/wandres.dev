// 1 · a todos: cualquier ventana que escuche
app.emit("catalogo-actualizado", &resumen)?;

// 2 · a una concreta, por su etiqueta
app.emit_to("main", "indexado-progreso", (hechos, total))?;

// 3 · a los que cumplan una condición
app.emit_filter("proyecto-cambiado", &resumen, |target| {
    // por ejemplo: todas menos la que originó el cambio
    !matches!(target, tauri::EventTarget::WebviewWindow { label } if label == origen)
})?;
