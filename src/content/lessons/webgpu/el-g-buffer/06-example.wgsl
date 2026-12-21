struct SalidaGBuffer {
  @location(0) albedoOclusion: vec4f,   // rgba8unorm-srgb
  @location(1) normal:         vec2f,   // rg16float
  @location(2) material:       vec4f,   // rgba8unorm
  @location(3) emisivo:        vec4f,   // rgba16float
};

@fragment
fn fs_gbuffer(e: Varyings) -> SalidaGBuffer {
  var s: SalidaGBuffer;
  s.albedoOclusion = vec4f(albedoDeTextura(e.uv), oclusion(e.uv));
  s.normal         = codificarOct(normalize(e.normalVista));
  s.material       = vec4f(rugosidad, metalicidad, f32(idMaterial) / 255.0, 0.0);
  s.emisivo        = vec4f(emisivo, 0.0);
  return s;
}
