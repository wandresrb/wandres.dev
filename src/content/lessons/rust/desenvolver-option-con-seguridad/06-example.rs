let x: Option<i32> = Some(5);
let vacio: Option<i32> = None;

x.unwrap();                       // 5
x.expect("x debería venir del parser");   // 5, con mensaje si fallara
vacio.unwrap_or(0);               // 0
vacio.unwrap_or_else(|| calculo_caro());  // llama al closure solo aquí
vacio.unwrap_or_default();        // 0, el Default de i32
