// tras el diálogo, ampliar el ámbito para ESA ruta
use tauri_plugin_fs::FsExt;

if let Some(ruta) = elegida {
    app.fs_scope().allow_file(&ruta)?;
}
