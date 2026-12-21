#[cfg(target_os = "macos")]
{
    use window_vibrancy::{apply_vibrancy, NSVisualEffectMaterial};
    let win = app.get_webview_window("main").unwrap();
    apply_vibrancy(&win, NSVisualEffectMaterial::HudWindow, None, None)
        .expect("no se pudo aplicar la vibrancy");
}
