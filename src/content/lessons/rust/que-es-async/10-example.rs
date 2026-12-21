// CPU pesado dentro de async: MAL, congela el hilo trabajador y sus tareas vecinas.
let hash = calcular_hash_lento(&datos);

// Remedio: delega el trabajo bloqueante a un pool aparte y sigue cediendo.
let hash = tokio::task::spawn_blocking(move || calcular_hash_lento(datos)).await?;
