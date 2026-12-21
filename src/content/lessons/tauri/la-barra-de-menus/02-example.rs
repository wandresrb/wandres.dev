let edicion = SubmenuBuilder::new(app, "Edición")
    .undo().redo()
    .separator()
    .cut().copy().paste().select_all()
    .build()?;
