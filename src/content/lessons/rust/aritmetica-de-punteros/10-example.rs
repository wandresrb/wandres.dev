let a = [1_u8; 4];
let b = [2_u8; 4];
let pa: *const u8 = a.as_ptr();
// Aunque calcules la direccion numerica de b partiendo de pa,
// el puntero resultante conserva la procedencia de a: leer b por ahi es UB.
let _ = pa.wrapping_add(b.as_ptr() as usize - pa as usize);
