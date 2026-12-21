use tauri::async_runtime;

// lanzar una tarea que sobrevive al comando
async_runtime::spawn(async move { … });

// ejecutar algo asíncrono desde un contexto que no lo es
let r = async_runtime::block_on(async { … });

// llevarse un manejador a otro sitio
let h = async_runtime::handle();
