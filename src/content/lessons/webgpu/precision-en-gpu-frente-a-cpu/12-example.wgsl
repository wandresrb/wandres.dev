struct Interpolado {
  @builtin(position) posicion: vec4f,
  @location(0) normal: vec3f,                        // perspective, por defecto
  @location(1) @interpolate(flat) indiceMaterial: u32, // exacto, sin interpolar
}
