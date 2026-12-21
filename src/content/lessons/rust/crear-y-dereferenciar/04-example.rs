#[repr(packed)]
struct Paquete { bandera: u8, valor: u32 }

let s = Paquete { bandera: 1, valor: 7 };
// let r = &s.valor;             // ERROR: campo potencialmente desalineado
let p = &raw const s.valor;      // OK: puntero crudo, no exige alineacion
let v = unsafe { p.read_unaligned() };
assert_eq!(v, 7);
