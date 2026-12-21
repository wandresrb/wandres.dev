fn normalizarSeguro(v : vec3f, porDefecto : vec3f) -> vec3f {
  let l2 = dot(v, v);
  return select(porDefecto, v * inverseSqrt(l2), l2 > 1e-12);
}
