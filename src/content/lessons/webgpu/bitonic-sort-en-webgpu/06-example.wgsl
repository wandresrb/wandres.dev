const WG:     u32 = 256u;
const BLOQUE: u32 = 2u * WG;      // 512 elementos por workgroup

@group(0) @binding(1) var<storage, read_write> claves: array<u32>;

var<workgroup> s: array<u32, BLOQUE>;

@compute @workgroup_size(WG)
fn ordenarBloque(@builtin(workgroup_id)          wid: vec3u,
                 @builtin(local_invocation_index) t:  u32) {
  let base = wid.x * BLOQUE;
  s[t]      = claves[base + t];
  s[t + WG] = claves[base + t + WG];
  workgroupBarrier();

  for (var k: u32 = 2u; k <= BLOQUE; k <<= 1u) {
    for (var j: u32 = k >> 1u; j > 0u; j >>= 1u) {
      let i = (t / j) * (2u * j) + (t % j);
      let l = i + j;
      let creciente = ((base + i) & k) == 0u;
      let a = s[i];
      let b = s[l];
      if ((a > b) == creciente) { s[i] = b; s[l] = a; }
      workgroupBarrier();
    }
  }

  claves[base + t]      = s[t];
  claves[base + t + WG] = s[t + WG];
}
