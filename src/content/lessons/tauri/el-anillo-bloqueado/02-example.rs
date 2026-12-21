// la lectura va a un hilo aparte, y la interfaz muestra que está en curso
let secreto = tauri::async_runtime::spawn_blocking(move || {
    secretos::leer(&cuenta)
}).await??;
