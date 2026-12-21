tauri::Builder::default()
    .register_uri_scheme_protocol("miniatura", |ctx, request| {
        // aquí hay lógica: comprobar, generar, cachear
        let id = extraer_id(request.uri());
        let bytes = generar_miniatura(id);   // o servirla de la caché
        tauri::http::Response::builder()
            .header("Content-Type", "image/webp")
            .body(bytes)
            .unwrap()
    })
