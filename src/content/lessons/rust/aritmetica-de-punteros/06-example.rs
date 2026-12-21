use core::mem::offset_of;

#[repr(C)]
struct Encabezado {
    version: u8,
    reservado: u8,
    longitud: u16,
    checksum: u32,
}

let offset_chk = offset_of!(Encabezado, checksum); // cálculo seguro en compilación (ej. 4 bytes)
assert_eq!(offset_chk, 4);

// Salto de puntero seguro usando byte_add y el offset formal:
unsafe fn leer_checksum(base: *const Encabezado) -> u32 {
    let ptr_chk = (base as *const u8).byte_add(offset_of!(Encabezado, checksum)) as *const u32;
    *ptr_chk
}
