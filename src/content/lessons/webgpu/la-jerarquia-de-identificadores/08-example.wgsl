const WG: u32 = 64u;
var<workgroup> parcial: array<f32, WG>;

@group(0) @binding(0) var<storage, read>       datos:    array<f32>;
@group(0) @binding(1) var<storage, read_write> porGrupo: array<f32>;

@compute @workgroup_size(WG)
fn main(
  @builtin(global_invocation_id)   gid: vec3u,
  @builtin(local_invocation_index) li:  u32,
  @builtin(workgroup_id)           wid: vec3u,
) {
  // global -> array en storage
  var v = 0.0;
  if (gid.x < arrayLength(&datos)) { v = datos[gid.x]; }

  // local -> array en memoria workgroup
  parcial[li] = v;
  workgroupBarrier();

  // reduccion en arbol, omitida aqui

  // workgroup -> un resultado por grupo
  if (li == 0u) { porGrupo[wid.x] = parcial[0]; }
}
