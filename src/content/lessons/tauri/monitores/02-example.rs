// Todos los conectados ahora mismo.
for m in app.available_monitors()? {
    println!("{:?} · {:?} en {:?}, escala {}",
        m.name(), m.size(), m.position(), m.scale_factor());
}

// El principal, y el que contiene una ventana concreta.
let principal = app.primary_monitor()?;
let actual = win.current_monitor()?;   // None si la ventana no está en ninguno
