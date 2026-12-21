macro_rules! mapa {
    ( $( $clave:expr => $valor:expr ),* $(,)? ) => {{
        let mut m = std::collections::HashMap::new();
        $( m.insert($clave, $valor); )*
        m
    }};
}

let edades = mapa!{ "ana" => 30, "leo" => 25 };
