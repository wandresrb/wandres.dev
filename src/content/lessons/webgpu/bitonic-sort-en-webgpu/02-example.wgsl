struct Paso { j: u32, k: u32, n: u32 };
@group(0) @binding(0) var<uniform> p: Paso;
@group(0) @binding(1) var<storage, read_write> claves: array<u32>;

@compute @workgroup_size(64)
fn pasoGlobal(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= p.n) { return; }

  let l = i ^ p.j;
  if (l <= i) { return; }        // cada par lo procesa el indice menor

  let creciente = (i & p.k) == 0u;
  let a = claves[i];
  let b = claves[l];
  if ((a > b) == creciente) {
    claves[i] = b;
    claves[l] = a;
  }
}
