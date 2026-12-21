@fragment
fn fs(entrada : Salida) -> @location(0) vec4<f32> {
  let tam = vec2<f32>(textureDimensions(origen, 0));
  let d = 0.25 / tam;
  return (textureSample(origen, muestreo, entrada.uv + vec2<f32>(-d.x, -d.y))
        + textureSample(origen, muestreo, entrada.uv + vec2<f32>( d.x, -d.y))
        + textureSample(origen, muestreo, entrada.uv + vec2<f32>(-d.x,  d.y))
        + textureSample(origen, muestreo, entrada.uv + vec2<f32>( d.x,  d.y))) * 0.25;
}
