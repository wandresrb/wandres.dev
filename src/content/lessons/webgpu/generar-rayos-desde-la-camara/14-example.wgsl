// lowbias32: avalancha completa, tres multiplicaciones y tres desplazamientos.
fn hash(v: u32) -> u32 {
  var x = v;
  x = x ^ (x >> 16u);
  x = x * 0x7feb352du;
  x = x ^ (x >> 15u);
  x = x * 0x846ca68bu;
  x = x ^ (x >> 16u);
  return x;
}

fn aFloat(u: u32) -> f32 { return f32(u) * 2.3283064365386963e-10; }  // 1 / 2^32

fn jitterDe(indice: u32, frame: u32) -> vec2<f32> {
  let h = hash(indice ^ hash(frame));
  return vec2<f32>(aFloat(h), aFloat(hash(h)));
}
