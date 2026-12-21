.setup(|app| {
    let win = app.get_webview_window("main").unwrap();
    let rescate = win.clone();
    // Si en tres segundos nadie la ha mostrado, la mostramos igual.
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(std::time::Duration::from_secs(3)).await;
        if !rescate.is_visible().unwrap_or(false) {
            let _ = rescate.show();
        }
    });
    Ok(())
})
