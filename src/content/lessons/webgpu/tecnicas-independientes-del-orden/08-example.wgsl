@fragment
fn resolver(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let acum = textureLoad(acumulacion, vec2i(p.xy), 0);
  let rev  = textureLoad(revelado,    vec2i(p.xy), 0).r;
  // El max evita dividir por cero donde no hubo ningun fragmento.
  let medio = acum.rgb / max(acum.a, 1e-5);
  return vec4f(medio, rev);
}
