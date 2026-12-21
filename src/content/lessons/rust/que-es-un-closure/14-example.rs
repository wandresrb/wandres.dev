let datos = vec![1, 2, 3];
let consume = || { let propio = datos; propio.len() }; // mueve datos adentro
// println!("{datos:?}");  // ERROR: datos ya fue movido al closure
