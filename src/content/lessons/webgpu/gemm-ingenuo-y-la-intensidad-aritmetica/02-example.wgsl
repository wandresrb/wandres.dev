struct Dims { M: u32, N: u32, K: u32, _r: u32 };
@group(0) @binding(0) var<uniform> d: Dims;
@group(0) @binding(1) var<storage, read>       A: array<f32>;   // M x K
@group(0) @binding(2) var<storage, read>       B: array<f32>;   // K x N
@group(0) @binding(3) var<storage, read_write> C: array<f32>;   // M x N

@compute @workgroup_size(16, 16)
fn gemm(@builtin(global_invocation_id) gid: vec3u) {
  let fila = gid.y;
  let col  = gid.x;
  if (fila >= d.M || col >= d.N) { return; }

  var acc = 0.0;
  for (var k: u32 = 0u; k < d.K; k = k + 1u) {
    acc = acc + A[fila * d.K + k] * B[k * d.N + col];
  }
  C[fila * d.N + col] = acc;
}
