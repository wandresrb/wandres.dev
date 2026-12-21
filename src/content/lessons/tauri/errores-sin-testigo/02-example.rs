// 1 · el resultado descartado
tauri::async_runtime::spawn(async move {
    sincronizar().await;              // devuelve Result y nadie lo mira
});

// 2 · el operador de propagación en una tarea que devuelve ()
tauri::async_runtime::spawn(async move {
    let datos = descargar().await?;   // ✗ ni siquiera compila… o sí, si el bloque
    guardar(datos).await?;            //   devuelve Result, y entonces se descarta igual
});

// 3 · el pánico
tauri::async_runtime::spawn(async move {
    let x = mapa.get("clave").unwrap();   // si no está, la tarea muere en silencio
});
