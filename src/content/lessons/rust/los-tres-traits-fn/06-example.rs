// Intento clásico: closure síncrono que devuelve un Future
let enviar = |dato: &str| async move {
    procesar_red(dato).await;
};
