override TAM: u32 = 64u;

@compute @workgroup_size(TAM)
fn main(@builtin(workgroup_id) wid: vec3u,
        @builtin(local_invocation_index) li: u32) {
  // El despacho es de anchoGrupos x altoGrupos grupos.
  let grupoLineal = wid.y * anchoGrupos + wid.x;
  let i = grupoLineal * TAM + li;
  if (i >= totalParticulas) { return; }
  // ...
}
