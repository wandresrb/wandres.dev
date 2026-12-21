// Solo valido si v >= 0. Para negativos hay que invertir los bits.
fn atomicMaxPositivo(p: ptr<storage, atomic<u32>, read_write>, v: f32) {
  atomicMax(p, bitcast<u32>(v));
}
