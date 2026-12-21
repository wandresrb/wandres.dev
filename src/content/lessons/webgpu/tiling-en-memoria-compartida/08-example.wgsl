const TB: u32 = 64u;    // lado del bloque de C
const TK: u32 = 8u;     // profundidad de la fase
const R:  u32 = 4u;     // 16x16 invocaciones x 4x4 elementos = 64x64

var<workgroup> tA: array<f32, TB * TK>;
var<workgroup> tB: array<f32, TK * TB>;

@compute @workgroup_size(16, 16)
fn gemmRegistros(@builtin(workgroup_id) wid: vec3u,
                 @builtin(local_invocation_id) lid: vec3u) {
  var acc: array<array<f32, R>, R>;    // 16 acumuladores en registros
  for (var i = 0u; i < R; i++) {
    for (var j = 0u; j < R; j++) { acc[i][j] = 0.0; }
  }

  for (var f: u32 = 0u; f < (d.K + TK - 1u) / TK; f = f + 1u) {
    // ... cargar tA y tB cooperativamente, con relleno cero ...
    workgroupBarrier();

    for (var k: u32 = 0u; k < TK; k = k + 1u) {
      // R valores de A y R de B, leidos una vez de memoria compartida
      var a: array<f32, R>;
      var b: array<f32, R>;
      for (var i = 0u; i < R; i++) { a[i] = tA[(lid.y * R + i) * TK + k]; }
      for (var j = 0u; j < R; j++) { b[j] = tB[k * TB + lid.x * R + j]; }
      // R*R = 16 multiplicaciones y sumas con 2R = 8 lecturas
      for (var i = 0u; i < R; i++) {
        for (var j = 0u; j < R; j++) { acc[i][j] += a[i] * b[j]; }
      }
    }
    workgroupBarrier();
  }
  // ... escribir los R*R elementos de C con sus guardias ...
}
