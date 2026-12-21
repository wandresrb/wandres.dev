// build.rs
use tauri_build::{Attributes, AppManifest};

fn main() {
    tauri_build::try_build(
        Attributes::new().app_manifest(
            AppManifest::new().commands(&[
                "cargar_proyecto",
                "guardar_proyecto",
                "listar_proyectos",
                "sincronizar_catalogo",
            ]),
        ),
    )
    .expect("no se pudo construir el manifiesto de la aplicación");
}
