// Centrar en el monitor donde está el cursor, sin aritmética de escalado.
if let Some(m) = app.monitor_from_point(x, y)? {
    let area = m.work_area();
    let tam = win.outer_size()?;
    let pos = tauri::PhysicalPosition::new(
        area.position.x + (area.size.width as i32 - tam.width as i32) / 2,
        area.position.y + (area.size.height as i32 - tam.height as i32) / 2,
    );
    win.set_position(pos)?;
}
