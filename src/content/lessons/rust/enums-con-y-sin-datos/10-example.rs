#[repr(u8)]
enum Estado {
    Inactivo = 0,
    Activo   = 1,
    Error    = 255,
}

fn main() {
    let code = Estado::Error as u8;   // 255: casteo directo a entero
    assert_eq!(code, 255);
}
