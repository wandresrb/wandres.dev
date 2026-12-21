// interceptar y decidir: lo interno navega, lo externo va al navegador del sistema
WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
    .on_navigation(|url| {
        // solo se permite navegar dentro de la propia app
        url.scheme() == "tauri" || url.host_str() == Some("tauri.localhost")
    })
    .build()?;
