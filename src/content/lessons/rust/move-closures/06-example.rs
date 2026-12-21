let datos = vec![1, 2, 3];

// Sin move: captura &datos (solo lee), datos sigue disponible.
let ver = || println!("{}", datos.len());
ver();
println!("{datos:?}");   // ok

let datos = vec![1, 2, 3];
// Con move: captura datos por valor, datos se traslada al closure.
let poseer = move || println!("{}", datos.len());
poseer();
// println!("{datos:?}");  // ERROR: datos fue movido al closure
