// bindings.rs — el builder, en una función para poder usarlo dos veces
use tauri_specta::{collect_commands, Builder};

pub fn builder() -> Builder<tauri::Wry> {
    Builder::<tauri::Wry>::new().commands(collect_commands![
        crate::proyectos::comandos::cargar_proyecto,
        crate::proyectos::comandos::guardar_proyecto,
    ])
}

#[cfg(test)]
mod export {
    #[test]
    fn export_bindings() {
        super::builder()
            .export(specta_typescript::Typescript::default(), "../src/lib/bindings.ts")
            .expect("no se pudo exportar el binding");
    }
}
