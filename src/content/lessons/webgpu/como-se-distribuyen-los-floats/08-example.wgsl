fn exponenteDe(x: f32) -> u32 {
  return (bitcast<u32>(x) >> 23u) & 0xffu;
}

// El siguiente float representable hacia arriba, para x positivo y finito.
fn siguiente(x: f32) -> f32 {
  return bitcast<f32>(bitcast<u32>(x) + 1u);
}

fn escalonDe(x: f32) -> f32 {
  return siguiente(x) - x;
}
