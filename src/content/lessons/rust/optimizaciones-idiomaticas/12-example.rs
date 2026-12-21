use std::mem::size_of;

#[repr(C)]                                   // orden fijo: sufre el padding
struct ConReprC { a: u8, b: u64, c: u8 }     // 8 + 8 + 8 = 24 bytes por alineacion

struct Compacta { a: u8, b: u64, c: u8 }     // Rust reordena: cabe en 16 bytes

fn main() {
    assert_eq!(size_of::<ConReprC>(), 24);
    assert_eq!(size_of::<Compacta>(), 16);   // mismos campos, menos memoria
}
