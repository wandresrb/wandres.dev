let menu = MenuBuilder::new(app)
    .items(&[
        &SubmenuBuilder::new(app, "Archivo")
            .text("nuevo", "Nuevo proyecto")
            .text("abrir", "Abrir…")
            .separator()
            .text("guardar", "Guardar")
            .build()?,
        &edicion,
        &SubmenuBuilder::new(app, "Ayuda").text("docs", "Documentación").build()?,
    ])
    .build()?;

app.set_menu(menu)?;
app.on_menu_event(|app, ev| match ev.id().as_ref() {
    "nuevo" => { /* … */ }
    "abrir" => { /* … */ }
    _ => {}
});
