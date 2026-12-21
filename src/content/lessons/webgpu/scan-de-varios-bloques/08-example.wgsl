// Kernel 1: marcar. bandera[i] = 1 si el elemento sobrevive.
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read>       fuente:  array<Particula>;
@group(0) @binding(2) var<storage, read_write> bandera: array<u32>;

@compute @workgroup_size(256)
fn marcar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= params.conteo) { return; }
  bandera[i] = select(0u, 1u, fuente[i].vida > 0.0);
}
