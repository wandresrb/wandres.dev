macro_rules! con_temporal {
    ($e:expr) => {{
        let resultado = 40;   // el "resultado" de la macro, contexto de la macro
        resultado + $e
    }};
}

fn main() {
    let resultado = 2;                       // el "resultado" del usuario, otro contexto
    let total = con_temporal!(resultado);    // pasa SU resultado, que vale 2
    assert_eq!(total, 42);                   // 40 + 2, sin ninguna colision
}
