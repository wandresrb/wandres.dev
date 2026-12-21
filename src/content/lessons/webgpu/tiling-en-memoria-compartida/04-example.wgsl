const T: u32 = 16u;

struct Dims { M: u32, N: u32, K: u32, _r: u32 };
@group(0) @binding(0) var<uniform> d: Dims;
@group(0) @binding(1) var<storage, read>       A: array<f32>;
@group(0) @binding(2) var<storage, read>       B: array<f32>;
@group(0) @binding(3) var<storage, read_write> C: array<f32>;

var<workgroup> tA: array<array<f32, T>, T>;
var<workgroup> tB: array<array<f32, T>, T>;

@compute @workgroup_size(T, T)
fn gemm(@builtin(workgroup_id)        wid: vec3u,
        @builtin(local_invocation_id) lid: vec3u) {

  let filaLocal = lid.y;
  let colLocal  = lid.x;
  let fila = wid.y * T + filaLocal;
  let col  = wid.x * T + colLocal;

  var acc = 0.0;
  let fases = (d.K + T - 1u) / T;

  for (var f: u32 = 0u; f < fases; f = f + 1u) {
    let kA = f * T + colLocal;      // columna de A que carga esta invocacion
    let kB = f * T + filaLocal;     // fila de B que carga esta invocacion

    // Relleno con cero fuera del dominio: el producto no se altera y
    // nadie sale por return, asi que las barreras siguen siendo uniformes.
    var vA = 0.0;
    if (fila < d.M && kA < d.K) { vA = A[fila * d.K + kA]; }
    var vB = 0.0;
    if (kB < d.K && col < d.N) { vB = B[kB * d.N + col]; }

    tA[filaLocal][colLocal] = vA;
    tB[filaLocal][colLocal] = vB;
    workgroupBarrier();

    for (var t: u32 = 0u; t < T; t = t + 1u) {
      acc = acc + tA[filaLocal][t] * tB[t][colLocal];
    }
    workgroupBarrier();            // antes de sobrescribir en la fase siguiente
  }

  if (fila < d.M && col < d.N) {
    C[fila * d.N + col] = acc;
  }
}
