fn config_global() -> &'static str {
    let cargada = String::from("valor leído al arrancar");
    Box::leak(cargada.into_boxed_str())   // renuncia a liberar: la vista vive todo el programa
}
