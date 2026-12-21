// 0 = finito, 1 = infinito, 2 = NaN. Ordenados para que max() elija lo peor.
fn claseIeee(x: f32) -> u32 {
  let bits = bitcast<u32>(x);
  if ((bits & 0x7f800000u) != 0x7f800000u) { return 0u; }  // exponente no lleno
  if ((bits & 0x007fffffu) != 0u)          { return 2u; }  // mantisa no nula: NaN
  return 1u;
}

fn claseVec3(v: vec3f) -> u32 {
  return max(max(claseIeee(v.x), claseIeee(v.y)), claseIeee(v.z));
}

@fragment
fn fs(entrada: Interpolado) -> @location(0) vec4f {
  let color = sombrear(entrada);
  let clase = claseVec3(color);
  let conInfinitos = select(color, vec3f(1.0, 1.0, 0.0), clase == 1u);
  let conNan       = select(conInfinitos, vec3f(1.0, 0.0, 1.0), clase == 2u);
  return vec4f(conNan, 1.0);
}
