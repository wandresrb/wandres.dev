const T: u32 = 16u;   // tiene que coincidir con @workgroup_size

struct Dims { M: u32, N: u32, K: u32, relleno: u32 };

@group(0) @binding(0) var<uniform> d: Dims;
@group(0) @binding(1) var<storage, read>       A: array<f32>;   // M por K
@group(0) @binding(2) var<storage, read>       B: array<f32>;   // K por N
@group(0) @binding(3) var<storage, read_write> C: array<f32>;   // M por N

var<workgroup> tileA: array<array<f32, T>, T>;
var<workgroup> tileB: array<array<f32, T>, T>;

@compute @workgroup_size(16, 16)
fn gemm(@builtin(workgroup_id)        wid: vec3u,
        @builtin(local_invocation_id) lid: vec3u) {

  let fila = wid.y * T + lid.y;
  let col  = wid.x * T + lid.x;
  let pasos = (d.K + T - 1u) / T;

  var acc = 0.0;

  for (var p: u32 = 0u; p < pasos; p = p + 1u) {
    let aCol  = p * T + lid.x;
    let bFila = p * T + lid.y;

    // Carga cooperativa: cada invocacion trae un elemento de cada tile.
    // Los hilos con lid.x consecutivo leen posiciones consecutivas de A y de B:
    // las dos cargas son coalescentes.
    if (fila < d.M && aCol < d.K) {
      tileA[lid.y][lid.x] = A[fila * d.K + aCol];
    } else {
      tileA[lid.y][lid.x] = 0.0;      // el cero no altera el producto
    }
    if (bFila < d.K && col < d.N) {
      tileB[lid.y][lid.x] = B[bFila * d.N + col];
    } else {
      tileB[lid.y][lid.x] = 0.0;
    }

    workgroupBarrier();   // nadie calcula hasta que el tile este completo

    for (var k: u32 = 0u; k < T; k = k + 1u) {
      acc = fma(tileA[lid.y][k], tileB[k][lid.x], acc);
    }

    workgroupBarrier();   // nadie sobrescribe el tile hasta que todos hayan leido
  }

  if (fila < d.M && col < d.N) {
    C[fila * d.N + col] = acc;
  }
}
