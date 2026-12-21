const TAM: u32 = 256u;
const CAP: u32 = 2u * TAM;
const NEUTRO: f32 = 0.0;
fn comb(a: f32, b: f32) -> f32 { return a + b; }

struct Params { conteo: u32 };
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read>       entrada: array<f32>;
@group(0) @binding(2) var<storage, read_write> salida:  array<f32>;

var<workgroup> buf: array<f32, CAP>;

@compute @workgroup_size(TAM)
fn scan(@builtin(global_invocation_id) gid: vec3u,
        @builtin(local_invocation_index) li: u32) {

  let i = gid.x;

  // Doble buffer por desplazamiento: dos mitades del mismo array.
  var lee:    u32 = 0u;
  var escribe: u32 = TAM;

  var v = NEUTRO;
  if (i < params.conteo) { v = entrada[i]; }
  buf[lee + li] = v;
  workgroupBarrier();

  for (var d: u32 = 1u; d < TAM; d <<= 1u) {
    var r = buf[lee + li];
    if (li >= d) { r = comb(buf[lee + li - d], r); }
    buf[escribe + li] = r;
    workgroupBarrier();
    let t = lee; lee = escribe; escribe = t;
  }

  // Inclusivo en buf[lee + li]. Exclusivo, desplazando uno.
  if (i < params.conteo) {
    var e = NEUTRO;
    if (li > 0u) { e = buf[lee + li - 1u]; }
    salida[i] = e;
  }
}
