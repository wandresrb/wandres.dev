fn claveDeF32(v: f32) -> u32 {
  let u = bitcast<u32>(v);
  // Si el signo es 1 -> invertir todo. Si es 0 -> invertir solo el signo.
  let mascara = select(0x80000000u, 0xffffffffu, (u >> 31u) == 1u);
  return u ^ mascara;
}

fn f32DeClave(k: u32) -> f32 {
  let mascara = select(0xffffffffu, 0x80000000u, (k >> 31u) == 1u);
  return bitcast<f32>(k ^ mascara);
}
