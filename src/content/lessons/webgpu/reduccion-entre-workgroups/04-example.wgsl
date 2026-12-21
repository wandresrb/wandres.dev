const TAM: u32 = 256u;
const NEUTRO: f32 = 0.0;
fn comb(a: f32, b: f32) -> f32 { return a + b; }

struct Params { conteo: u32 };
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read>       entrada: array<f32>;
@group(0) @binding(2) var<storage, read_write> salida:  array<f32>;

var<workgroup> buf: array<f32, TAM>;

@compute @workgroup_size(TAM)
fn reducir(@builtin(global_invocation_id) gid: vec3u,
           @builtin(local_invocation_index) li:  u32,
           @builtin(workgroup_id)           wid: vec3u,
           @builtin(num_workgroups)         nwg: vec3u) {

  let zancada = nwg.x * TAM;
  var acc = NEUTRO;
  var i = gid.x;
  loop {
    if (i >= params.conteo) { break; }
    acc = comb(acc, entrada[i]);
    i += zancada;
  }

  buf[li] = acc;
  workgroupBarrier();

  for (var s: u32 = TAM / 2u; s > 0u; s >>= 1u) {
    if (li < s) { buf[li] = comb(buf[li], buf[li + s]); }
    workgroupBarrier();
  }

  if (li == 0u) { salida[wid.x] = buf[0]; }
}
