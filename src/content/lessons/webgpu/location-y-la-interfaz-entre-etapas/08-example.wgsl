struct SalidaGBuffer {
  @location(0) albedo   : vec4f,   // rgba8unorm
  @location(1) normal   : vec4f,   // rgba16float
  @location(2) material : vec4f,   // rgba8unorm
};

@fragment
fn fs(entrada : SalidaVS) -> SalidaGBuffer {
  var s : SalidaGBuffer;
  s.albedo   = vec4f(color, 1.0);
  s.normal   = vec4f(normalize(entrada.normal) * 0.5 + 0.5, 0.0);
  s.material = vec4f(rugosidad, metalico, 0.0, 1.0);
  return s;
}
