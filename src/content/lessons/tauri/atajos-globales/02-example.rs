use tauri_plugin_global_shortcut::GlobalShortcutExt;

// registrar devuelve un resultado, y hay que mirarlo
match app.global_shortcut().register("CmdOrCtrl+Shift+Space") {
    Ok(()) => estado.atajo_activo = true,
    Err(e) => {
        // probablemente esté ocupado. Nivel siguiente apartado
        log::warn!("no se pudo registrar el atajo: {e}");
        estado.atajo_activo = false;
    }
}
