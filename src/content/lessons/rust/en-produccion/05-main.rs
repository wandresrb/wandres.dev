let permisos = Arc::new(Semaphore::new(2));
let mut tareas = JoinSet::new();
for (nombre, ms) in [("a", 300), ("b", 100), ("c", 100), ("d", 300)] {
    let permisos = Arc::clone(&permisos);
    tareas.spawn(async move {
        let _permiso = permisos.acquire().await.unwrap();
        descargar(nombre, ms, t0).await;
    });
}
tareas.join_all().await;
