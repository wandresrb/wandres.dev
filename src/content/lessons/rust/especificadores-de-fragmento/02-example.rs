macro_rules! definir_constante {
    ($nombre:ident : $tipo:ty = $valor:expr) => {
        const $nombre: $tipo = $valor;
    };
}

definir_constante!(LIMITE : u32 = 1_000);
definir_constante!(SALUDO : &str = "hola");
