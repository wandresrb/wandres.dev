macro_rules! vector {
    ( $( $x:expr ),* $(,)? ) => {{
        let mut v = Vec::new();
        $( v.push($x); )*
        v
    }};
}

let ok = vector![10, 20, 30,]; // ahora la coma final se acepta
