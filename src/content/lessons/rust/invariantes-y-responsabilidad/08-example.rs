let a = [10u8, 20, 30];
let p = a.as_ptr();
let q = p.wrapping_add(10);   // direccion fuera de la asignacion de `a`
// Desreferenciar q es UB: su procedencia es la de `a`, y ahi no cae dentro.
