let mut n = 0;
let m: &mut i32 = &mut n;   // en realidad &'a mut i32: el préstamo mutable también tiene región
*m += 1;                    // la región de `m` termina en su último uso, como toda referencia
