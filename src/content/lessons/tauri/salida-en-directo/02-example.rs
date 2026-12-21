let (mut rx, child) = app.shell().command("ffmpeg").args([...]).spawn()?;

let mut ultimo = Instant::now();
while let Some(evento) = rx.recv().await {
    match evento {
        CommandEvent::Stdout(linea) => acumular(&linea),
        CommandEvent::Stderr(linea) => {
            // muchas herramientas informan del progreso por la salida de error
            if let Some(p) = interpretar_progreso(&linea) {
                // nivel 40.3: por cambio perceptible, no por línea
                if ultimo.elapsed() > Duration::from_millis(200) {
                    ultimo = Instant::now();
                    let _ = app.emit("progreso", p);
                }
            }
        }
        CommandEvent::Terminated(t) => return terminar(t),
        _ => {}
    }
}
