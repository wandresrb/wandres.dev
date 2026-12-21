// Bits 0..15: indice de material. Bits 16..23: banderas.
fn material(empaquetado : u32) -> u32 { return empaquetado & 0xffffu; }
fn esTransparente(empaquetado : u32) -> bool { return (empaquetado & (1u << 16u)) != 0u; }
