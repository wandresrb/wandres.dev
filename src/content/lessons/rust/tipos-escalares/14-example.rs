// Contador que satura en lugar de envolver a 0:
let volumen: u8 = 250;
let nuevo = volumen.saturating_add(20);  // 255, no 14
assert_eq!(nuevo, 255);
