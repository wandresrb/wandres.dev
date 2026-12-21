// INUTIL: cada valor se carga y se lee una sola vez.
var<workgroup> cache: array<f32, 64>;

@compute @workgroup_size(64)
fn malo(@builtin(global_invocation_id) gid: vec3u,
        @builtin(local_invocation_index) li: u32) {
  cache[li] = entrada[gid.x];
  workgroupBarrier();
  salida[gid.x] = cache[li] * 2.0;   // podria haber leido entrada directamente
}
