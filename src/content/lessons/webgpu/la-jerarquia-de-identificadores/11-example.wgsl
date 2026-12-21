@group(0) @binding(0) var origen:  texture_2d<f32>;
@group(0) @binding(1) var destino: texture_storage_2d<rgba8unorm, write>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  let dims = textureDimensions(destino);
  if (gid.x >= dims.x || gid.y >= dims.y) { return; }
  let c = textureLoad(origen, vec2i(gid.xy), 0);
  textureStore(destino, vec2i(gid.xy), vec4f(1.0 - c.rgb, c.a));
}
