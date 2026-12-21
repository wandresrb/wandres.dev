@group(0) @binding(2) var salida : texture_storage_2d<rgba32float, write>;

@compute @workgroup_size(8, 8)
fn generar(@builtin(global_invocation_id) gid: vec3<u32>) {
  let dims = textureDimensions(salida);
  if (gid.x >= dims.x || gid.y >= dims.y) { return; }

  let indice = gid.y * dims.x + gid.x;
  let jitter = jitterDe(indice, cam.frame);
  let rayo   = generarRayo(gid.xy, dims, jitter);

  // Placeholder verificable: un degradado vertical de cielo.
  let a = 0.5 * (rayo.dir.y + 1.0);
  let color = mix(vec3<f32>(1.0, 1.0, 1.0), vec3<f32>(0.5, 0.7, 1.0), a);

  textureStore(salida, gid.xy, vec4<f32>(color, 1.0));
}
