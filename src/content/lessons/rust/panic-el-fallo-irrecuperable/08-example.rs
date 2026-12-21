use std::panic;

let resultado = panic::catch_unwind(|| {
    procesar_peticion()   // si entra en panico, no derriba el proceso
});
match resultado {
    Ok(v) => v,
    Err(_causa) => registrar_y_seguir(),   // el hilo sobrevive
}
