fn leer(t: texture_2d<f32>, s: sampler, uv: vec2f) -> vec4f {
  if (MIP_FORZADO > 0.0) {
    return textureSampleLevel(t, s, uv, MIP_FORZADO);
  }
  return textureSample(t, s, uv);
}
