struct SalidaVS {
  @builtin(position) clip : vec4f,
  @location(0) @interpolate(flat, either) triangulo : u32,
};

@vertex
fn vs(@builtin(vertex_index) vi : u32) -> SalidaVS {
  var s : SalidaVS;
  s.triangulo = vi / 3u;
  // ...
  return s;
}
