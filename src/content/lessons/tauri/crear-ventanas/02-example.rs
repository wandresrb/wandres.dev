use tauri::{WebviewUrl, WebviewWindowBuilder};

let win = WebviewWindowBuilder::new(
    app,
    "settings",                                  // la etiqueta, única
    WebviewUrl::App("ajustes.html".into()),      // una ruta de tu frontend
)
.title("Ajustes")
.inner_size(520.0, 620.0)
.resizable(false)
.build()?;
