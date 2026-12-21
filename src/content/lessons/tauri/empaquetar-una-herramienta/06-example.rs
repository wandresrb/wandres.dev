use tauri_plugin_shell::ShellExt;

let salida = app.shell()
    .sidecar("mitool")?              // por su nombre lógico, sin sufijo
    .args(["--entrada", ruta])
    .output()
    .await?;
