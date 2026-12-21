@group(0) @binding(0) var<storage, read_write> acumulador: atomic<u32>;

fn atomicAddF32(p: ptr<storage, atomic<u32>, read_write>, v: f32) {
  var viejo = atomicLoad(p);
  loop {
    let nuevo = bitcast<u32>(bitcast<f32>(viejo) + v);
    let r = atomicCompareExchangeWeak(p, viejo, nuevo);
    if (r.exchanged) { break; }
    viejo = r.old_value;      // otro se adelanto: reintentar con su valor
  }
}
