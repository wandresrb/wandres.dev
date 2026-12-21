@group(0) @binding(0) var colorMS : texture_multisampled_2d<f32>;
@group(0) @binding(1) var depthMS : texture_depth_multisampled_2d;

@fragment
fn resolverAMano(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let coord = vec2i(p.xy);
  let n = i32(textureNumSamples(colorMS));

  var suma = vec4f(0.0);
  for (var s = 0; s < n; s++) {
    // textureLoad con indice de muestra: no hay sampler ni filtrado.
    suma += textureLoad(colorMS, coord, s);
  }
  return suma / f32(n);
}
