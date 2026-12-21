struct SalidaVS {
  @builtin(position)                        clip   : vec4f,
  @location(0)                              uv     : vec2f,   // perspective por defecto
  @location(1) @interpolate(linear)         pant   : vec2f,
  @location(2) @interpolate(flat)           idMat  : u32,
};
