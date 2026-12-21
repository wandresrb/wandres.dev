@group(0) @binding(2) var mapaSombra : texture_depth_2d;
@group(0) @binding(3) var cmpSombra  : sampler_comparison;

fn visibilidad(posLuz : vec3<f32>) -> f32 {
  // De clip space a coordenadas de textura: xy a [0,1] con la Y invertida.
  let uv = posLuz.xy * vec2<f32>(0.5, -0.5) + vec2<f32>(0.5, 0.5);
  let z  = posLuz.z - 0.002;              // sesgo contra el acné de sombra

  // Media de 3x3 muestras, cada una ya filtrada por el hardware.
  var suma = 0.0;
  let paso = 1.0 / 2048.0;
  for (var y = -1; y <= 1; y = y + 1) {
    for (var x = -1; x <= 1; x = x + 1) {
      suma = suma + textureSampleCompare(
        mapaSombra, cmpSombra, uv + vec2<f32>(f32(x), f32(y)) * paso, z);
    }
  }
  return suma / 9.0;
}
