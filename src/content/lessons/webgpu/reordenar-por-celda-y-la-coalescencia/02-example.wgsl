struct Particula { pos: vec3f, vida: f32, vel: vec3f, masa: f32 };

@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read>       ordenado: array<u32>;
@group(0) @binding(2) var<storage, read>       origen:   array<Particula>;
@group(0) @binding(3) var<storage, read_write> destino:  array<Particula>;

@compute @workgroup_size(64)
fn reordenar(@builtin(global_invocation_id) gid: vec3u) {
  let k = gid.x;
  if (k >= p.conteo) { return; }
  destino[k] = origen[ordenado[k]];
}
