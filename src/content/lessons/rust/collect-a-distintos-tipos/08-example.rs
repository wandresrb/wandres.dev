use std::collections::HashMap;

let precios = [("pan", 2), ("leche", 1)];
let mapa: HashMap<&str, i32> = precios.into_iter().collect();
assert_eq!(mapa["pan"], 2);
