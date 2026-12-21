#[tauri::command]
async fn menu_contextual(app: AppHandle, ventana: Window, ctx: Contexto) -> Result<(), Error> {
    let menu = match ctx {
        Contexto::Proyecto { id } => MenuBuilder::new(&app)
            .text(format!("abrir:{id}"), "Abrir")
            .text(format!("renombrar:{id}"), "Renombrar…")
            .separator()
            .text(format!("borrar:{id}"), "Borrar")
            .build()?,
        Contexto::Texto => MenuBuilder::new(&app)
            .cut().copy().paste().separator().select_all()
            .build()?,
        Contexto::Vacio => MenuBuilder::new(&app).text("nuevo", "Nuevo proyecto").build()?,
    };
    ventana.popup_menu(&menu)?;
    Ok(())
}
