// En sitio: correcto para particulas independientes.
@compute @workgroup_size(64)
fn integrar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= p.conteo) { return; }
  var q = cine[i];                       // copia local
  q.vel = q.vel + aceleracion(q) * p.dt;
  q.pos = q.pos + q.vel * p.dt;
  cine[i] = q;
}
