@fragment
fn fs(in: VsOut) -> @location(0) vec4f {
  let material = evaluarMaterial(in);
  if (material.a < ruido(in.pos.xy)) { discard; }
  return vec4f(material.rgb, 1.0);
}
