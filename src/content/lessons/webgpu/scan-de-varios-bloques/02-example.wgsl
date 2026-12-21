const N: u32 = 512u;   // elementos por bloque, igual que en la pasada 1

struct Params { conteo: u32 };
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read_write> datos:    array<f32>;
@group(0) @binding(2) var<storage, read>       desfases: array<f32>;

@compute @workgroup_size(256)
fn sumarDesfase(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= params.conteo) { return; }
  datos[i] = datos[i] + desfases[i / N];
}
