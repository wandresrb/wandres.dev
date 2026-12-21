struct SalidaVS {
  @builtin(position)                     clip   : vec4f,
  @location(0)                           uv     : vec2f,   // perspective, center
  @location(1) @interpolate(flat)        idMat  : u32,
  @location(2) @interpolate(linear)      lineal : f32,
  @location(3) @interpolate(perspective, sample) porMuestra : vec3f,
};
