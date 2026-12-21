let trabajos = app.state::<Trabajos>().inner().clone();
let manejador = tauri::async_runtime::spawn(async move {
    hacer_el_trabajo(testigo_clon).await;
    trabajos.dar_de_baja(id);          // pase lo que pase, se quita del registro
});
