struct Particula { pos : vec2<f32>, vel : vec2<f32> };

@group(0) @binding(0) var<uniform>              params  : Params;
@group(0) @binding(1) var<storage, read>        entrada : array<Particula>;
@group(0) @binding(2) var<storage, read_write>  salida  : array<Particula>;

@compute @workgroup_size(64)
fn paso(@builtin(global_invocation_id) id : vec3<u32>) {
  let i = id.x;
  let n = arrayLength(&entrada);
  if (i >= n) { return; }

  var p = entrada[i];
  var fuerza = vec2<f32>(0.0, -9.8);

  // Lee vecinos del buffer de ENTRADA: consistente, del paso anterior.
  for (var j = 0u; j < n; j = j + 1u) {
    if (j == i) { continue; }
    let d = entrada[j].pos - p.pos;
    let r2 = max(dot(d, d), 0.0001);
    fuerza = fuerza - normalize(d) * params.repulsion / r2;
  }

  p.vel = p.vel + fuerza * params.dt;
  p.pos = p.pos + p.vel * params.dt;
  salida[i] = p;
}
