const N: u32 = 4096u;

@group(0) @binding(0) var<storage, read>       m: array<f32>;
@group(0) @binding(1) var<storage, read_write> sumas: array<f32>;

// VERSION A: un hilo por fila. Cada hilo recorre su fila entera.
@compute @workgroup_size(64)
fn porFila(@builtin(global_invocation_id) gid: vec3u) {
  let fila = gid.x;
  if (fila >= N) { return; }
  var s = 0.0;
  for (var k: u32 = 0u; k < N; k = k + 1u) {
    s = s + m[fila * N + k];       // hilos vecinos leen a 16 KB de distancia
  }
  sumas[fila] = s;
}
