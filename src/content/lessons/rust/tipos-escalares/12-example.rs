let a: u8 = 200;

let r1 = a.checked_add(100);     // Option: None si desborda -> Some/None
let r2 = a.wrapping_add(100);    // envuelve siempre: 200+100 -> 44
let r3 = a.saturating_add(100);  // se queda en el límite: -> 255
let (r4, hubo) = a.overflowing_add(100); // (44, true): valor + flag
