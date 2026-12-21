async fn saludar() -> usize {
    let dato = String::from("hola mundo");   // local
    let vista = &dato[0..4];                 // referencia a otro local
    esperar_un_tick().await;                 // SUSPENSION: se guarda el estado
    println!("{vista}");                     // vista se usa DESPUES del await
    vista.len()
}
