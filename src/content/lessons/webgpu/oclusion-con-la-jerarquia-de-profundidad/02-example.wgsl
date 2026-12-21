// Nivel 0: copiar el depth buffer a una textura r32float con mips.
@group(0) @binding(0) var profundidad : texture_depth_2d;
@group(0) @binding(1) var destino     : texture_storage_2d<r32float, write>;

@compute @workgroup_size(8, 8)
fn copiar(@builtin(global_invocation_id) gid : vec3<u32>) {
  let dim = textureDimensions(destino);
  if (gid.x >= dim.x || gid.y >= dim.y) {
    return;
  }
  let d = textureLoad(profundidad, vec2<i32>(gid.xy), 0);
  textureStore(destino, gid.xy, vec4<f32>(d, 0.0, 0.0, 0.0));
}
