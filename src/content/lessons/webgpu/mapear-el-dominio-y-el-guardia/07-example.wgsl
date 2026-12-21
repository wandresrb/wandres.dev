const ANCHO: u32 = 4096u;      // debe coincidir con el valor de JS
const TAM:   u32 = 64u;

@compute @workgroup_size(TAM)
fn main(
  @builtin(workgroup_id)           wid: vec3u,
  @builtin(local_invocation_index) li:  u32,
) {
  let grupo = wid.y * ANCHO + wid.x;
  let i = grupo * TAM + li;
  if (i >= params.conteo) { return; }
  // ...
}
