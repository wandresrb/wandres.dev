// concepto: rust-tipos-escalares
pub fn suma(a: u8, b: u8) -> u16 {
    u16::from(a.wrapping_add(b))
}
