let a = |x| x + 1;                       // tipos inferidos
let b = |x: i32| -> i32 { x + 1 };       // tipos explicitos, cuerpo en bloque
let c = || println!("sin parametros");   // cero parametros
