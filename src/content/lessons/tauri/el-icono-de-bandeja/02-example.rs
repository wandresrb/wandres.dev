let menu = MenuBuilder::new(app)
    .text("mostrar", "Mostrar ventana")
    .separator()
    .text("estado", "Sincronizado hace 2 min")   // informativo, desactivado
    .separator()
    .text("salir", "Salir")
    .build()?;

TrayIconBuilder::new()
    .icon(icono_por_tema(app)?)
    .menu(&menu)
    .show_menu_on_left_click(false)     // en Windows y Linux, la pulsación izquierda muestra la ventana
    .on_tray_icon_event(|tray, ev| { /* … */ })
    .build(app)?;
