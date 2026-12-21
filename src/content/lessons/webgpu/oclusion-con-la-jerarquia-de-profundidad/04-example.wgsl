@group(0) @binding(0) var origen  : texture_2d<f32>;
@group(0) @binding(1) var destino : texture_storage_2d<r32float, write>;

@compute @workgroup_size(8, 8)
fn reducir(@builtin(global_invocation_id) gid : vec3<u32>) {
  let dim = textureDimensions(destino);
  if (gid.x >= dim.x || gid.y >= dim.y) {
    return;
  }

  let base = vec2<i32>(gid.xy) * 2;
  let d00 = textureLoad(origen, base + vec2<i32>(0, 0), 0).r;
  let d10 = textureLoad(origen, base + vec2<i32>(1, 0), 0).r;
  let d01 = textureLoad(origen, base + vec2<i32>(0, 1), 0).r;
  let d11 = textureLoad(origen, base + vec2<i32>(1, 1), 0).r;

  // Convencion cerca 0 y lejos 1: el resumen conservador es el mas lejano.
  textureStore(destino, gid.xy, vec4<f32>(max(max(d00, d10), max(d01, d11)), 0.0, 0.0, 0.0));
}
