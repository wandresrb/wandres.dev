// guardar la referencia a los elementos que cambian de estado
struct MenuVivo {
    guardar: MenuItem<Wry>,
    deshacer: MenuItem<Wry>,
    cerrar_proyecto: MenuItem<Wry>,
}

pub fn actualizar(menu: &MenuVivo, estado: &Estado) -> Result<(), Error> {
    menu.guardar.set_enabled(estado.hay_cambios)?;
    menu.deshacer.set_enabled(estado.puede_deshacer)?;
    menu.cerrar_proyecto.set_enabled(estado.proyecto.is_some())?;
    Ok(())
}
