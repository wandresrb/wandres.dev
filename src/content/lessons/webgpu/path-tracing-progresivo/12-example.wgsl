@group(0) @binding(0) var<uniform> cam : Uniformes;
@group(0) @binding(1) var<storage, read_write> acumulador : array<vec4<f32>>;
@group(0) @binding(2) var salida : texture_storage_2d<rgba32float, write>;

@compute @workgroup_size(8, 8)
fn principal(@builtin(global_invocation_id) gid: vec3<u32>) {
  let dims = textureDimensions(salida);
  if (gid.x >= dims.x || gid.y >= dims.y) { return; }

  let indice = gid.y * dims.x + gid.x;
  sembrar(indice, cam.frame);

  let jitter = vec2<f32>(aleatorio(), aleatorio());
  let color  = caminar(generarRayo(gid.xy, dims, jitter));

  // Media incremental. WebGPU inicializa los buffers a cero, asi que en la
  // primera muestra n vale 1 y mix devuelve el color tal cual.
  let n      = f32(cam.muestras) + 1.0;
  let previo = acumulador[indice].rgb;
  let media  = mix(previo, color, 1.0 / n);

  acumulador[indice] = vec4<f32>(media, n);
  textureStore(salida, gid.xy, vec4<f32>(media, 1.0));
}
