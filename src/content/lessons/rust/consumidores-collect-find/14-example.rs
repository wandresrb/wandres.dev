let mayor = [3, 9, 2, 7].iter().max();                  // Some(&9), recorre todo
let donde = [3, 9, 2, 7].iter().position(|n| *n == 2);  // Some(2), corta al hallarlo
let tercero = (0..).nth(3);                             // Some(3), sobre un rango infinito
