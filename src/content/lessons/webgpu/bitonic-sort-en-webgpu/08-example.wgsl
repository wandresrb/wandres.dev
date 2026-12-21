struct Paso { j: u32, k: u32, n: u32 };
@group(0) @binding(0) var<uniform> p: Paso;

@compute @workgroup_size(WG)
fn fusionarBloque(@builtin(workgroup_id)          wid: vec3u,
                  @builtin(local_invocation_index) t:  u32) {
  let base = wid.x * BLOQUE;
  s[t]      = claves[base + t];
  s[t + WG] = claves[base + t + WG];
  workgroupBarrier();

  for (var j: u32 = BLOQUE >> 1u; j > 0u; j >>= 1u) {
    let i = (t / j) * (2u * j) + (t % j);
    let l = i + j;
    let creciente = ((base + i) & p.k) == 0u;
    let a = s[i];
    let b = s[l];
    if ((a > b) == creciente) { s[i] = b; s[l] = a; }
    workgroupBarrier();
  }

  claves[base + t]      = s[t];
  claves[base + t + WG] = s[t + WG];
}
