@group(0) @binding(0) var gNormal: texture_multisampled_2d<f32>;

@fragment
fn fs_sombreado(@builtin(position) pos: vec4f,
                @builtin(sample_index) muestra: u32) -> @location(0) vec4f {
  let coord = vec2u(pos.xy);
  let n = decodificarOct(textureLoad(gNormal, coord, muestra).xy);
  // ...
}
