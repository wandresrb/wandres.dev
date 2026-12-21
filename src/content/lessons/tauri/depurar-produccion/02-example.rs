// En setup: compiladas siempre, abiertas solo si alguien lo pide.
#[cfg(feature = "devtools")]
{
    if std::env::var("MI_APP_DEVTOOLS").is_ok() {
        if let Some(w) = app.get_webview_window("main") {
            w.open_devtools();
        }
    }
}
